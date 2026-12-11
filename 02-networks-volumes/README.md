# Session 2: Networks and volumes

**Work from this directory:** `cd 02-networks-volumes`

**Goal:** make containers find each other and keep their data. You run
MongoDB and Mongo Express (a web UI for it) by hand, see why the default
network cannot resolve container names, create a **user-defined network**
where it can, and put MongoDB's data in a **named volume** that outlives
the container. Then you use a **bind mount** to get a backup out onto your
Mac.

**Starting state:** nothing from this repo running (Session 1 cleaned up).
**Ending state:** network `docker-lab-network`, volume
`docker-lab-mongo-data`, and the containers `docker-lab-mongo` and
`docker-lab-mongo-express` running. Session 3 adds the app to them.

## Golden rule

**Data goes in volumes, never in the container.** And containers talk to
each other **by name**, on a network you created, never by IP address.

## Prerequisites

    docker version --format '{{.Server.Version}}'

Port **8081** must be free.

---

## Starting checks

    docker ps -a --filter name=docker-lab --format '{{.Names}}'     # nothing
    docker network ls --filter name=docker-lab --format '{{.Name}}' # nothing

### Bootstrap

    docker network create docker-lab-network
    docker volume create docker-lab-mongo-data
    docker run -d --name docker-lab-mongo --network docker-lab-network \
      -v docker-lab-mongo-data:/data/db mongo:8.0
    docker run -d --name docker-lab-mongo-express --network docker-lab-network -p 8081:8081 \
      -e ME_CONFIG_MONGODB_URL=mongodb://docker-lab-mongo:27017 \
      -e ME_CONFIG_BASICAUTH_USERNAME=admin -e ME_CONFIG_BASICAUTH_PASSWORD=lab-password \
      mongo-express:1.0.2

---

## Step 1: The default network has no names

**Do**

    docker run -d --name docker-lab-mongo mongo:8.0
    docker run --rm alpine:3.25 ping -c1 -W1 docker-lab-mongo
    docker inspect docker-lab-mongo --format '{{range .Mounts}}{{.Type}} {{.Name}} -> {{.Destination}}{{"\n"}}{{end}}'
    docker rm -f -v docker-lab-mongo

**Expect**

- `ping: bad address 'docker-lab-mongo'`.
- Two mounts of type `volume` with long random names, on `/data/configdb`
  and `/data/db`.

**Why**

Without `--network`, containers join the default `bridge` network. It
connects them, but it has **no DNS**: names do not resolve. User-defined
networks do.

The `mongo` image declares `VOLUME /data/db` in its Dockerfile, so Docker
creates an **anonymous volume** for it even if you ask for nothing. Its
random name makes it easy to lose: `rm -v` removes it with the container,
and without `-v` it stays behind, orphaned (`docker volume ls`).

---

## Step 2: A network and a named volume

**Do**

    docker network create docker-lab-network
    docker volume create docker-lab-mongo-data
    docker run -d --name docker-lab-mongo --network docker-lab-network \
      -v docker-lab-mongo-data:/data/db mongo:8.0
    docker run -d --name docker-lab-mongo-express --network docker-lab-network -p 8081:8081 \
      -e ME_CONFIG_MONGODB_URL=mongodb://docker-lab-mongo:27017 \
      -e ME_CONFIG_BASICAUTH_USERNAME=admin -e ME_CONFIG_BASICAUTH_PASSWORD=lab-password \
      mongo-express:1.0.2
    docker run --rm --network docker-lab-network alpine:3.25 nslookup docker-lab-mongo
    docker network inspect docker-lab-network \
      --format '{{range .Containers}}{{.Name}} {{.IPv4Address}}{{"\n"}}{{end}}'

Open <http://localhost:8081> (admin / lab-password).

**Expect**

- `Name: docker-lab-mongo`, `Address: 172.x.0.2`.
- Both containers on the network, each with its own address.
- Mongo Express lists the databases `admin`, `config`, `local`.

**Why**

Docker runs a DNS server for each user-defined network: every container's
name (and its `--network-alias`es) resolves to its current address. The
address changes when a container is recreated; the name does not. Mongo
Express reaches MongoDB as `docker-lab-mongo:27017`, and MongoDB publishes
**no** port to your Mac at all: only containers on the network can reach it.

---

## Step 3: Data that outlives the container

**Do**

Wait until MongoDB accepts connections, then write a document:

    until docker exec docker-lab-mongo mongosh --quiet --eval 'db.runCommand({ping: 1}).ok' 2>/dev/null | grep -q 1; do sleep 1; done
    docker exec docker-lab-mongo mongosh testdb --quiet \
      --eval 'db.items.insertOne({name: "written before the container was replaced"}).acknowledged'

Now replace the container:

    docker rm -f docker-lab-mongo
    docker run -d --name docker-lab-mongo --network docker-lab-network \
      -v docker-lab-mongo-data:/data/db mongo:8.0
    until docker exec docker-lab-mongo mongosh --quiet --eval 'db.runCommand({ping: 1}).ok' 2>/dev/null | grep -q 1; do sleep 1; done
    docker exec docker-lab-mongo mongosh testdb --quiet --eval 'db.items.find({}, {_id: 0}).toArray()'

**Expect**

- `true` after the insert.
- After the new container starts: `[ { name: 'written before the container was replaced' } ]`.

**Why**

The volume is a separate object with its own life. A new container that
mounts it finds the data where the old one left it. That is how you
upgrade a database container (new image, same volume) without losing
anything. `docker volume ls` and `docker system df -v` show it and its size
(about 200 MB: MongoDB preallocates its journal).

---

## Step 4: A bind mount for a backup

**Do**

    mkdir -p backup
    docker run --rm --network docker-lab-network -v "$PWD/backup":/backup mongo:8.0 \
      mongodump --uri mongodb://docker-lab-mongo:27017/testdb --archive=/backup/testdb.archive
    ls -l backup/

**Expect**

- `done dumping testdb.items (1 document)`.
- `backup/testdb.archive` on your Mac.

**Why**

A **bind mount** (`-v /host/path:/container/path`) maps a folder of the
host into the container. Use it to share files with your Mac (source code,
config, backups); use **named volumes** for data that only containers need.
This one-off container borrowed the `mongodump` tool from the `mongo`
image, reached the database by name, wrote to your folder, and removed
itself.

| | Named volume | Bind mount |
|---|---|---|
| Lives in | Docker's storage (`/var/lib/docker/volumes/...` in the VM) | A folder you choose on the host |
| Created by | `docker volume create`, or on first use | You |
| Good for | Database files, anything only containers use | Config, source code, exchanging files with the host |

---

## End of Session 2: checkpoint

- [ ] `docker ps --filter name=docker-lab` shows `docker-lab-mongo` and `docker-lab-mongo-express`
- [ ] `docker volume ls --filter name=docker-lab` shows `docker-lab-mongo-data`
- [ ] <http://localhost:8081> shows the `testdb` database with one item

Keep them running: Session 3 adds the app.

## Cleanup

Only if you stop here:

    docker rm -f docker-lab-mongo docker-lab-mongo-express
    docker network rm docker-lab-network
    docker volume rm docker-lab-mongo-data     # deletes the data
    rm -r backup

---

## Troubleshooting

| Symptom | Check |
|---|---|
| `ping: bad address` on the user network | Is the target container on the same network? `docker network inspect docker-lab-network` |
| `MongoServerSelectionError` or `ECONNREFUSED` | MongoDB is still starting: wait with the `until` loop |
| Mongo Express keeps restarting | It started before MongoDB: `docker restart docker-lab-mongo-express` |
| `401 Unauthorized` at <http://localhost:8081> | The login is admin / lab-password |
| `volume is in use` on `docker volume rm` | Remove the container that mounts it first |
| `network has active endpoints` on `docker network rm` | Remove the containers on it first |

## Done when you can, without looking

- [ ] explain why names resolve on a user-defined network and not on the default one
- [ ] run two containers that talk by name, with only one port published to the host
- [ ] keep a database's data across container replacements with a named volume
- [ ] explain where an anonymous volume comes from, and how to avoid losing it
- [ ] choose between a named volume and a bind mount

## Stretch ideas

- Restore the backup into a second database:
  `docker run --rm --network docker-lab-network -v "$PWD/backup":/backup mongo:8.0 mongorestore --uri mongodb://docker-lab-mongo:27017 --archive=/backup/testdb.archive --nsFrom 'testdb.*' --nsTo 'restored.*'`
- `docker network connect` / `disconnect`: move a running container
  between networks.
- `--network-alias db`: give MongoDB a second name, and point Mongo Express
  at `mongodb://db:27017`.
