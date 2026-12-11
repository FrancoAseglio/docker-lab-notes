# Session 3: Write a Dockerfile

**Work from this directory:** `cd 03-dockerfile`

**Goal:** build the items app (Node.js + Express) into an image of your
own. You read a Dockerfile instruction by instruction, build it, see the
**layer cache** save a dependency install, compare it with a Dockerfile in
the wrong order, keep files out of the image with a `.dockerignore`, and run
the app on Session 2's network, where it finds MongoDB and the item you
wrote there.

**Starting state:** Session 2's network, volume, `docker-lab-mongo` and
`docker-lab-mongo-express` running.
**Ending state:** the same, plus the image `docker-lab-app:1.0` and the
container `docker-lab-app` on <http://localhost:3000>.

Files in this folder:

| File | What it is |
|---|---|
| `Dockerfile` | The app's image, with a comment on every instruction |
| `Dockerfile.naive` | The same, with `COPY . .` before `npm ci` (Step 2) |
| `Dockerfile.dockerignore`, `Dockerfile.naive.dockerignore` | What stays out of each image (Step 3) |

The app's source is in `../app`: the **build context** of every build here.

## Golden rule

**Order layers from the least to the most often changed.** Base image,
then dependencies, then your code. The cache then rebuilds only what
changed.

## Prerequisites

    docker buildx version     # BuildKit, the default builder

Port **3000** must be free.

---

## Starting checks

    docker ps --filter name=docker-lab --format '{{.Names}}'   # docker-lab-mongo, docker-lab-mongo-express

### Bootstrap

If Session 2 is not running, run its **Bootstrap** block first, then:

    docker build -f Dockerfile -t docker-lab-app:1.0 ../app
    docker run -d --name docker-lab-app --network docker-lab-network -p 3000:3000 \
      -e MONGO_HOST=docker-lab-mongo -e MONGO_PORT=27017 -e MONGO_DB=testdb docker-lab-app:1.0

---

## Step 1: Build the image

Read `Dockerfile` from top to bottom first.

**Do**

    docker build -f Dockerfile -t docker-lab-app:1.0 ../app
    docker image ls docker-lab-app
    docker image history docker-lab-app:1.0

**Expect**

- Steps `[1/5]` to `[5/5]`, one per instruction that changes files. The
  `npm ci` step prints `added 133 packages`.
- `docker-lab-app:1.0`, about 320 MB on disk (80 MB compressed content).
- `history`: one line per instruction, newest first. `RUN npm ci` is the
  big one (about 63 MB); `COPY . .` is about 70 kB. Below `WORKDIR` are the
  layers of `node:22-alpine` itself.

**Why**

`docker build -f Dockerfile ../app` means: use **this** Dockerfile, and
send the folder `../app` as the build context. Without `-f`, Docker would
use `../app/Dockerfile`, the app's own one, and this lab's files would be
ignored.

Each `FROM`, `COPY` and `RUN` produces a layer; `WORKDIR`, `EXPOSE`,
`ENTRYPOINT` and `CMD` only change the image's settings. `npm ci` installs
exactly what `package-lock.json` says: the same versions on every build.

---

## Step 2: The cache, and the wrong order

**Do**

    docker build -f Dockerfile.naive -t docker-lab-app:naive ../app
    echo "built at $(date +%T)" > ../app/public/build-note.txt
    docker build --progress=plain -f Dockerfile -t docker-lab-app:1.0 ../app 2>&1 | grep -E 'CACHED|npm ci|added'
    docker build --progress=plain -f Dockerfile.naive -t docker-lab-app:naive ../app 2>&1 | grep -E 'CACHED|npm ci|added'
    rm ../app/public/build-note.txt

**Expect**

- `Dockerfile`: `WORKDIR`, `COPY package.json ...` and `RUN npm ci` are
  `CACHED`; only `COPY . .` runs again.
- `Dockerfile.naive`: `COPY . .` runs, and so does `RUN npm ci`: `added 133
  packages, and audited 134 packages in 3s`.

**Why**

A layer is reused when its instruction and everything it depends on are
unchanged; once one layer changes, every layer after it is rebuilt. A new
file in the source changes `COPY . .`. In the good order, `npm ci` comes
before it and only depends on the two package files, so it stays cached.
On a real project the install takes minutes, not seconds, on every commit.

---

## Step 3: Keep files out of the image

**Do**

    echo "secret=do-not-ship" > ../app/.env
    echo "# notes" > ../app/NOTES.md
    docker build -q -f Dockerfile -t docker-lab-app:1.0 ../app
    docker run --rm --entrypoint ls docker-lab-app:1.0 -a
    rm ../app/.env ../app/NOTES.md

**Expect**

- `config  models  node_modules  package-lock.json  package.json  public
  routes  server.js`: no `.env`, no `NOTES.md`, no Dockerfile.

**Why**

`COPY . .` copies the whole build context, unless a `.dockerignore`
excludes files. Without it, a local `.env` with real passwords, a `.git`
folder or a host `node_modules` built for macOS would end up in the image,
and anyone who pulls the image can read them. BuildKit reads
`Dockerfile.dockerignore` (named after the Dockerfile, next to it) before
the context's own `.dockerignore`, which is how this lab keeps its own
rules.

`node_modules` is ignored for a second reason: the image installs its own,
built for Linux.

---

## Step 4: Run it, and ENTRYPOINT vs. CMD

**Do**

    docker run -d --name docker-lab-app --network docker-lab-network -p 3000:3000 \
      -e MONGO_HOST=docker-lab-mongo -e MONGO_PORT=27017 -e MONGO_DB=testdb docker-lab-app:1.0
    sleep 3
    curl -s localhost:3000/healthz
    curl -s localhost:3000/items
    docker logs docker-lab-app | head -2
    docker run --rm docker-lab-app:1.0 --version
    docker run --rm --entrypoint whoami docker-lab-app:1.0

Open <http://localhost:3000>, add an item, and see it in Mongo Express
(<http://localhost:8081>, database `testdb`, collection `items`).

**Expect**

- `{"status":"ok"}`.
- The item from Session 2: `[{"_id":"...","name":"written before the
  container was replaced",...}]`.
- `Server running on http://localhost:3000` and `Connected to MongoDB
  database: testdb`.
- `v22.x.x`: the container ran `node --version`.
- `root`.

**Why**

The app reads its settings from **environment variables** (`-e`), so the
same image runs anywhere: here `MONGO_HOST` is the container name of
Session 2.

`ENTRYPOINT ["node"]` is the program, `CMD ["server.js"]` its default
argument. Anything after the image name in `docker run` replaces `CMD`
only, so `--version` became `node --version`. `--entrypoint` replaces the
program itself.

The app runs as **root** in this image. That works, but if someone breaks
into the app, they are root in the container. The app's own
`../app/Dockerfile` adds `USER node`; Session 10 explains why it matters.

---

## End of Session 3: checkpoint

- [ ] `curl -s localhost:3000/healthz` returns `{"status":"ok"}`
- [ ] `docker image ls docker-lab-app` shows `1.0` and `naive`

Keep everything running: Session 4 compares images, Session 5 pushes this one.

## Cleanup

Only if you stop here:

    docker rm -f docker-lab-app
    docker image rm docker-lab-app:1.0 docker-lab-app:naive

and Session 2's cleanup.

---

## Troubleshooting

| Symptom | Check |
|---|---|
| The build ignores your changes to this folder's `Dockerfile` | `-f Dockerfile` is missing: Docker used `../app/Dockerfile` |
| `npm ci` fails: `package.json and package-lock.json are not in sync` | The lock file is outdated: run `npm install --package-lock-only` in `../app` |
| The app exits with `MongoDB connection error` | Is `docker-lab-mongo` running and on `docker-lab-network`? Are the `-e` values right? |
| `curl: (52) Empty reply` | The app is still starting: wait a few seconds |
| `.env` still in the image | Was the build run with `-f Dockerfile`? Is `.env` listed in `Dockerfile.dockerignore`? |

## Done when you can, without looking

- [ ] write a Dockerfile for a Node.js app, with the layers in the right order
- [ ] explain when a layer is rebuilt, and why the order matters
- [ ] keep secrets and junk out of an image with a `.dockerignore`
- [ ] explain the build context and `-f`
- [ ] explain ENTRYPOINT vs. CMD, and override each one
- [ ] configure a container through environment variables

## Stretch ideas

- Add `ARG NODE_VERSION=22` before `FROM node:${NODE_VERSION}-alpine` and
  build with `--build-arg NODE_VERSION=24`.
- `docker build --no-cache`: what does a cold build cost?
- Replace `ENTRYPOINT`/`CMD` with `CMD ["node", "server.js"]`. What changes for
  `docker run docker-lab-app:1.0 --version`?
