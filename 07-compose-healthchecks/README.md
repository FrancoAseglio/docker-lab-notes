# Session 7: Healthchecks, start order, restarts, profiles

**Work from this directory:** `cd 07-compose-healthchecks`

**Goal:** make Session 6's project behave like something you would leave
running. You add **healthchecks** so Docker knows when a service really
works, make the app **wait** for a healthy database, add **restart
policies** and watch one bring a crashed app back, put the admin UI behind
a **profile**, and split development and production settings into
**override files**.

**Starting state:** Session 6's project `docker-lab` running.
**Ending state:** the same project from this folder's files, every
service `(healthy)`, Mongo Express started with the `tools` profile.

| File | When it is used |
|---|---|
| `compose.yaml` | Always |
| `compose.override.yaml` | Automatically, by a plain `docker compose up` |
| `compose.prod.yaml` | Only with `-f compose.yaml -f compose.prod.yaml` (then the override is **not** loaded) |
| `.env` | Same values as Session 6 |

## Golden rule

**"Started" is not "ready".** A container whose process runs may still be
useless. Say what "working" means in a healthcheck, and make everything
else depend on that.

## Prerequisites

    docker compose version

---

## Starting checks

    docker compose ps --format '{{.Service}} {{.Status}}'   # app, mongodb, mongo-express Up (no health yet)

### Bootstrap

    docker compose --profile tools up -d --remove-orphans

---

## Step 1: Healthchecks and a real start order

Read the `healthcheck:` and `depends_on:` blocks of `compose.yaml`.

**Do**

    docker compose up -d --remove-orphans
    docker compose ps --format '{{.Service}} {{.Status}}'
    docker compose rm -sf mongo-express
    docker inspect docker-lab-app-1 \
      --format '{{.State.Health.Status}} {{(index .State.Health.Log 0).Output}}'

Run `docker compose ps` again until the app says `(healthy)`.

**Expect**

- `up` recreates `mongodb` and `app`, then prints `docker-lab-mongodb-1
  Waiting` and `Healthy` **before** `docker-lab-app-1 Started`.
- `mongodb Up ... (healthy)`, `app Up ... (health: starting)`, then
  `(healthy)`.
- `mongo-express Up` is still there, from Session 6: it is now in a profile
  that is not active, and `--remove-orphans` only removes services that
  are gone from the file. `rm -sf` stops and removes it.
- `healthy {"status":"ok"}`: the output of the last check.

**Why**

A healthcheck is a command Docker runs inside the container every
`interval`. Exit code 0 is healthy; `retries` failures in a row make it
`unhealthy`; failures during `start_period` do not count. The app's check
calls `/healthz`, which answers 200 only while MongoDB is connected.

`depends_on` with `condition: service_healthy` makes Compose wait for the
dependency's healthcheck. Session 6's plain `depends_on` only waited for
the container to start: MongoDB could still be initializing.

---

## Step 2: When the database goes away

**Do**

    docker compose stop mongodb
    curl -s localhost:3000/healthz

Run `docker compose ps app` every 10 seconds until it says `(unhealthy)`, then:

    docker inspect docker-lab-app-1 \
      --format '{{.State.Health.FailingStreak}} {{(index .State.Health.Log 2).Output}}'
    docker compose start mongodb

Wait until the app is `(healthy)` again.

**Expect**

- `{"status":"database unavailable"}`.
- `(unhealthy)` after about 25 seconds: three failed checks, 10 seconds
  apart.
- `3 wget: server returned error: HTTP/1.1 503 Service Unavailable`.
- Healthy again a few seconds after MongoDB is back: the app reconnects by
  itself.

**Why**

Health is a **state** other tools act on: Compose for start order, Docker
Swarm and many platforms to replace containers, load balancers to stop
sending traffic. Docker itself does **not** restart an unhealthy container;
the restart policy (next step) acts on processes that exit.

---

## Step 3: A crash, and the restart policy

**Do**

    docker compose stop mongodb
    docker compose restart app

Wait about 40 seconds, then:

    docker inspect docker-lab-app-1 --format 'restarts={{.RestartCount}} status={{.State.Status}}'
    docker compose logs app --since 2m | grep -E 'error|running'
    docker compose start mongodb

**Expect**

- `restarts=1 status=running` (or more, if you waited longer).
- `MongoDB connection error: getaddrinfo ENOTFOUND mongodb`, then `Server
  running on http://localhost:3000` again.
- With MongoDB back, the app ends `(healthy)`.

**Why**

At start, the app gives MongoDB 30 seconds, then exits with code 1. With
`restart: unless-stopped`, Docker starts it again, and again, until it
works. The policies:

| Policy | Restarts when the process exits... |
|---|---|
| `no` (default) | never |
| `on-failure[:N]` | with a non-zero code (at most N times) |
| `unless-stopped` | for any reason, except after you stopped it (`docker stop`, `docker kill`, `compose stop`) |
| `always` | for any reason, and also at Docker start after a manual stop |

---

## Step 4: Override files

**Do**

    echo "served from your Mac, no rebuild" > ../app/public/hello.txt
    curl -s localhost:3000/hello.txt
    docker compose -f compose.yaml -f compose.prod.yaml up -d
    curl -s -o /dev/null -w '%{http_code}\n' localhost:3000/hello.txt
    docker compose ps app --format '{{.Ports}}'
    docker inspect docker-lab-app-1 --format 'restart={{.HostConfig.RestartPolicy.Name}} mounts={{len .Mounts}}'
    docker compose up -d
    rm ../app/public/hello.txt

**Expect**

- `served from your Mac, no rebuild`: `compose.override.yaml` bind-mounts
  `../app/public` into the container.
- With the production files: `404` (only the files baked into the image),
  port `127.0.0.1:3000->3000/tcp`, `restart=always mounts=0`.
- The last `up` goes back to the development setup.

**Why**

`compose.override.yaml` is merged on top of `compose.yaml` automatically:
a convenient place for development settings that must never reach
production. With explicit `-f` files, only those are used, in order; later
files override earlier ones. `!override` replaces a list (`ports`) instead
of adding to it. `docker compose -f ... config` shows the merged result.

---

## Step 5: Profiles

**Do**

    docker compose config --services
    docker compose --profile tools config --services
    docker compose --profile tools up -d
    curl -s -o /dev/null -w '%{http_code}\n' -u admin:lab-password localhost:8081

**Expect**

- `mongodb`, `app`; with the profile, also `mongo-express`.
- `200` from Mongo Express.

**Why**

A service with `profiles:` only starts when one of its profiles is active.
Admin tools, debug containers and one-off jobs stay in the same file
without starting with the app. `COMPOSE_PROFILES=tools` in `.env` would
activate it by default.

---

## End of Session 7: checkpoint

- [ ] `docker compose ps` shows `app` and `mongodb` `(healthy)`, `mongo-express` `Up`
- [ ] you can say which files a plain `docker compose up` reads

## Cleanup

Session 8 starts from this project. If you stop here:

    docker compose --profile tools down        # add -v to delete the data

---

## Troubleshooting

| Symptom | Check |
|---|---|
| `dependency failed to start: container docker-lab-mongodb-1 is unhealthy` | MongoDB did not answer `ping` in time: `docker compose logs mongodb`; the disk or memory may be short |
| The app stays `(health: starting)` | Normal for up to 20 s (`start_period`). Longer: `docker inspect` the health log |
| The app is `unhealthy` but not restarted | Expected: restart policies act on exits, not on health |
| `hello.txt` returns 404 in development | `compose.override.yaml` is not loaded: are you using `-f`? |
| Mongo Express does not start | It is in the `tools` profile: add `--profile tools` |

## Done when you can, without looking

- [ ] write a healthcheck for an HTTP service and for a database
- [ ] make a service wait for another one's health with `depends_on`
- [ ] explain what Docker does, and does not do, with an unhealthy container
- [ ] choose a restart policy, and say what each one does after a manual stop
- [ ] keep development settings in `compose.override.yaml`, and run without them
- [ ] put optional services behind a profile

## Stretch ideas

- Add a healthcheck to Mongo Express (`wget` against `:8081` with the basic
  auth header).
- Use `docker compose up --wait`: it returns only when every service is
  healthy. Useful in CI.
- Add `include:` in a new `compose.yaml` that reuses this one, and add a
  service to it.
