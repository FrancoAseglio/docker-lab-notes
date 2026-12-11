# Session 4: Base images and multi-stage builds

**Work from this directory:** `cd 04-multi-stage-builds`

**Goal:** choose what goes **under** your app. You build the same app on
three base images (full Debian, slim Debian, Alpine) and compare size and
contents, then write a **multi-stage build**: one stage with npm installs
the dependencies, and the final image is **distroless**, with the Node.js
runtime and your app and nothing else: no shell, no package manager. You see
what that buys, and what it costs when you need to debug.

**Starting state:** Session 3 running (network, MongoDB, the app on 3000),
image `docker-lab-app:1.0`.
**Ending state:** the same, plus the images `docker-lab-app:full`, `:slim`
and `:distroless`.

| File | Base |
|---|---|
| `Dockerfile.full` | `node:22` (Debian with build tools) |
| `Dockerfile.slim` | `node:22-slim` (Debian, minimal) |
| `../03-dockerfile/Dockerfile` | `node:22-alpine` (Alpine Linux, musl, BusyBox): image `docker-lab-app:1.0` |
| `Dockerfile` | Multi-stage: `node:22-slim` to install, `gcr.io/distroless/nodejs22-debian12:nonroot` to run |

## Golden rule

**Ship what runs the app, nothing more.** Every extra package is more to
download, more to scan, and more for an attacker to use.

## Prerequisites

    docker buildx version

The full `node:22` image is about 1.7 GB unpacked: have a few GB of disk free.

---

## Starting checks

    curl -s localhost:3000/healthz            # {"status":"ok"}
    docker image ls docker-lab-app            # 1.0 (and naive)

### Bootstrap

If Session 3 is not running, run its **Bootstrap** block first, then:

    docker build -f Dockerfile.full -t docker-lab-app:full ../app
    docker build -f Dockerfile.slim -t docker-lab-app:slim ../app
    docker build -t docker-lab-app:distroless ../app -f Dockerfile

---

## Step 1: Same app, three bases

**Do**

    docker build -f Dockerfile.full -t docker-lab-app:full ../app
    docker build -f Dockerfile.slim -t docker-lab-app:slim ../app
    docker image ls docker-lab-app
    for t in full slim 1.0; do
      echo "$t: $(docker run --rm --entrypoint sh docker-lab-app:$t -c 'ls /bin /usr/bin /sbin /usr/sbin | wc -l') programs"
    done

**Expect**

| Tag | Disk usage | Content size | Programs |
|---|---|---|---|
| `full` | ~1.7 GB | ~420 MB | ~1,600 |
| `slim` | ~430 MB | ~100 MB | ~800 |
| `1.0` (Alpine) | ~320 MB | ~81 MB | ~330 (mostly BusyBox links) |

(Exact numbers change with every image release.)

**Why**

The app and its `node_modules` are the same in all three; the difference is
the operating system underneath. `node:22` includes compilers, Python, git
and more: useful to **build** native modules, wasted at **run** time.
"Content size" is what a registry stores and a server downloads;
"disk usage" is the unpacked size.

Alpine is small because it uses **musl** instead of glibc and BusyBox
instead of the GNU tools. Most Node.js apps do not care; a few native
modules do. Slim keeps glibc.

---

## Step 2: A multi-stage build

Read `Dockerfile`: two `FROM` lines, two stages.

**Do**

    docker build -t docker-lab-app:distroless ../app -f Dockerfile
    docker image ls docker-lab-app:distroless
    docker image history docker-lab-app:distroless

**Expect**

- About 270 MB on disk, **about 60 MB of content**: smaller than Alpine.
- `history`: `COPY . .` (~135 kB), `COPY /usr/src/app/node_modules
  ./node_modules` (~48 MB), then the distroless base. **No** `RUN npm ci`:
  that happened in the first stage, which is not part of the image.

**Why**

Each `FROM` starts a new stage with a fresh file system. `COPY --from=deps`
takes files out of an earlier stage; everything else from it (npm, its
cache, the slim OS) is thrown away. That is the standard pattern for any
compiled or built app: a heavy stage to build, a minimal stage to run.

Distroless images (from Google) hold a language runtime and its
libraries, and nothing else. `:nonroot` runs as user 65532 by default.

---

## Step 3: Run it, and try to debug it

**Do**

    docker run -d --name docker-lab-app-distroless --network docker-lab-network -p 3001:3000 \
      -e MONGO_HOST=docker-lab-mongo -e MONGO_PORT=27017 -e MONGO_DB=testdb docker-lab-app:distroless
    sleep 3
    curl -s localhost:3001/healthz
    docker exec docker-lab-app-distroless sh
    docker inspect docker-lab-app-distroless \
      --format 'user={{.Config.User}} entrypoint={{json .Config.Entrypoint}} cmd={{json .Config.Cmd}}'
    docker run --rm docker-lab-app:distroless -e 'console.log(process.getuid())'

**Expect**

- `{"status":"ok"}`: the same app, on port 3001.
- `exec: "sh": executable file not found in $PATH`.
- `user=65532 entrypoint=["/nodejs/bin/node"] cmd=["server.js"]`.
- `65532`.

**Why**

No shell means no `docker exec ... sh`, and no `sh -c` for an attacker
either. To debug, you use the tools of the runtime itself (`node -e`
above), the `:debug` variant of the image (which adds BusyBox), or a
second container that shares the process and network namespaces
(Session 8). It is a trade-off: decide per image.

The base image set `USER 65532` for you: the app does not run as root,
without a line in the Dockerfile.

---

## Step 4: Build one stage only

**Do**

    docker build -q --target deps -t docker-lab-app:deps ../app -f Dockerfile
    docker run --rm docker-lab-app:deps ls node_modules | wc -l
    docker image rm docker-lab-app:deps
    docker rm -f docker-lab-app-distroless

**Expect**

- About 125 entries in `node_modules`.

**Why**

`--target` stops at a named stage. Use it to run tests in a stage that has
the dev dependencies, or to debug a build step, without changing the
Dockerfile.

---

## End of Session 4: checkpoint

- [ ] `docker image ls docker-lab-app` shows `1.0`, `full`, `slim`, `distroless`
- [ ] you can name the smallest one, and what it lacks

## Cleanup

The big images are not needed later:

    docker image rm docker-lab-app:full docker-lab-app:slim docker-lab-app:naive

Keep `docker-lab-app:1.0`: Session 5 pushes it.

---

## Troubleshooting

| Symptom | Check |
|---|---|
| `failed to resolve source metadata for gcr.io/distroless/...` | No access to gcr.io: check the network, or try again later |
| `exec format error` in the distroless image | A native module built for another platform: build both stages for the same platform |
| `Cannot find module` in the distroless image | `node_modules` not copied: the `COPY --from=deps` path must match the first stage's `WORKDIR` |
| Port 3001 in use | Use another host port: `-p 3002:3000` |

## Done when you can, without looking

- [ ] explain what makes `node:22`, `node:22-slim` and `node:22-alpine` different
- [ ] write a multi-stage build that installs in one stage and runs in another
- [ ] explain what does and does not end up in the final image
- [ ] say what distroless images remove, and how to debug one
- [ ] build a single stage with `--target`

## Stretch ideas

- `docker run --rm docker-lab-app:full npm --version` and the same on
  `:distroless`. Which images could run `npm install` at run time?
- Add a `test` stage after `deps` that installs dev dependencies and runs
  `npm test`; build it with `--target test` in CI.
- Try `gcr.io/distroless/nodejs22-debian12:debug-nonroot` and
  `docker exec -it ... sh`.
