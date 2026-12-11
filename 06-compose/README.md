# Session 6: Docker Compose

**Work from this directory:** `cd 06-compose`

**Goal:** replace the dozen `docker network`, `docker volume` and
`docker run` commands of Sessions 2 and 3 with one file. You describe the
app, MongoDB and Mongo Express in `compose.yaml`, read settings from
`.env`, start everything with one command, and learn what Compose does on
each `up`: what it recreates, what it leaves alone, and what `down` keeps.

**Starting state:** Session 5's cleanup done: no `docker-lab-app`,
`docker-lab-mongo` or `docker-lab-network`. The registry may still run.
**Ending state:** the Compose project `docker-lab` running: the app on
<http://localhost:3000>, Mongo Express on <http://localhost:8081>.

## Golden rule

**The file is the environment.** If it is not in `compose.yaml` (or
`.env`), it is not part of the setup: no extra `docker run` on the side.

## Prerequisites

    docker compose version      # v2 or later ("docker compose", not "docker-compose")

Ports **3000** and **8081** must be free.

---

## Starting checks

    docker ps --filter name=docker-lab --format '{{.Names}}'   # nothing, or only docker-lab-registry

### Bootstrap

    docker compose up -d --build

---

## Step 1: Read the file, check it, start it

Read `compose.yaml` and `.env`.

**Do**

    docker compose config --quiet && echo valid
    docker compose up -d --build
    docker compose ps
    docker network ls --filter name=docker-lab
    docker volume ls --filter name=docker-lab_

**Expect**

- `valid`.
- The app image is built, then three containers start:
  `docker-lab-app-1`, `docker-lab-mongodb-1`, `docker-lab-mongo-express-1`.
- `ps`: `app` with `0.0.0.0:3000->3000/tcp`, `mongo-express` with 8081,
  `mongodb` with only `27017/tcp` (not published).
- A network `docker-lab_default` and a volume `docker-lab_mongo-data`.

**Why**

Compose turns each **service** into one (or more) containers named
`<project>-<service>-<n>`. It creates a network for the project, and every
service is reachable on it **by its service name**: the app connects to
`mongodb`, exactly like Session 2's `docker-lab-mongo`, without you creating
anything. Volumes get the project prefix too, so two projects never share
one by accident.

`name: docker-lab` sets the project name; without it, Compose would use
the folder name (`06-compose`).

---

## Step 2: Use it

**Do**

    curl -s -X POST localhost:3000/items -H 'Content-Type: application/json' -d '{"name":"from compose"}'
    curl -s localhost:3000/items
    docker compose logs app
    docker compose exec mongodb mongosh testdb --quiet --eval 'db.items.countDocuments()'
    docker compose exec app getent hosts mongodb mongo-express
    docker compose config

**Expect**

- The new item, with an `_id`.
- `[{"name":"from compose",...}]`. This is a **new** volume: Session 2's
  item is not here.
- In the logs: `Connected to MongoDB database: testdb` and `POST /items
  received: { name: 'from compose' }`.
- `1`.
- Both names resolve to `172.x.0.x` addresses.
- `config` prints the whole file with every `${...}` replaced by its value
  from `.env`.

**Why**

`docker compose logs`, `exec`, `ps` and `top` take **service names**, not
container names. `.env` is read by Compose itself, for substitution in
the file; it does not reach the containers unless a value is passed in
`environment:`. `docker compose config` is the way to see what Compose
really runs.

---

## Step 3: Change something, run up again

**Do**

    docker compose up -d --build
    sed -i.bak 's/^MONGO_EXPRESS_PASSWORD=lab-password/MONGO_EXPRESS_PASSWORD=new-password/' .env
    docker compose up -d
    mv .env.bak .env
    docker compose up -d

**Expect**

- After a rebuild of an unchanged app: `docker-lab-app-1 Recreated` (the
  image was rebuilt from cache, and Compose replaced the container), the
  others `Running`.
- After the password change: **only** `docker-lab-mongo-express-1 Recreate`.
- After restoring `.env`: Mongo Express is recreated again.

**Why**

`up` compares each service's settings with its running container and
recreates only those that differ. A database whose settings did not change
keeps running through every `up`. This is the everyday loop: edit the file,
run `docker compose up -d`.

---

## Step 4: down keeps the volume, down -v does not

**Do**

    docker compose down
    docker volume ls --filter name=docker-lab_
    docker compose up -d
    sleep 3
    curl -s localhost:3000/items
    docker compose top app

**Expect**

- `down` removes the containers and the network: `Network docker-lab_default Removed`.
- `docker-lab_mongo-data` is still listed.
- After `up`: `[{"name":"from compose",...}]` is still there.
- `top`: one process, `node server.js`, run by user `1000` (`node`).

**Why**

`docker compose down` removes what can be recreated (containers,
networks). Named volumes stay until you ask: `docker compose down -v`. That
is the difference between "restart the lab" and "delete the data".

---

## End of Session 6: checkpoint

- [ ] `docker compose ps` shows three services `Up`
- [ ] `curl -s localhost:3000/items` lists `from compose`

Keep it running: Session 7 starts from this project.

## Cleanup

    docker compose down          # keeps the data
    docker compose down -v       # also deletes the volume

---

## Troubleshooting

| Symptom | Check |
|---|---|
| `port is already allocated` | Session 3's `docker-lab-app` (or another program) still holds 3000: Session 5's cleanup |
| `variable is not set. Defaulting to a blank string` | A `${...}` without a value in `.env`; are you running from this folder? |
| `docker-compose: command not found` | Use `docker compose` (with a space): Compose v2 is a Docker CLI plugin |
| The app logs `MongoDB connection error` | MongoDB was not ready yet: `docker compose restart app`. Session 7 fixes it for good |
| Old data appears in a "fresh" start | The volume survived `down`: use `down -v` to start empty |

## Done when you can, without looking

- [ ] describe an app with a database in `compose.yaml`, with build, ports, environment, volumes and depends_on
- [ ] explain the project name and how containers, networks and volumes are named
- [ ] explain what `.env` is for, and how to see the resolved file
- [ ] predict which containers `up -d` recreates after a change
- [ ] explain what `down` keeps and what `down -v` removes

## Stretch ideas

- `docker compose up -d --scale app=2`: why does it fail, and what would
  you change (hint: the host port)?
- Add a second Compose project in another folder and see that its
  `mongo-data` volume is a different one.
- `docker compose watch`: with a `develop.watch` section, sync
  `../app/public` into the container on every save.
