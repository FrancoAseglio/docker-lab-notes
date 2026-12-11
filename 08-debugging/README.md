# Session 8: Debugging containers

**Work from this directory:** `cd 08-debugging`

**Goal:** find out what a container is doing, and why it stopped. You read
**exit codes** and the error Docker records, follow logs with timestamps,
see why `node` as PID 1 makes `docker stop` slow and how `init` fixes it,
debug from a **second container** that shares the first one's network and
processes (the way to debug images without a shell), and use `stats`,
`events`, `system df` and `cp`.

**Starting state:** Session 7's project running.
**Ending state:** the same project from this folder (the app now has
`init: true`), all services healthy.

## Golden rule

**Read before you restart.** Exit code, last log lines, events: once the
container is gone, so is the evidence.

## Prerequisites

    docker compose version

---

## Starting checks

    docker compose ps --format '{{.Service}} {{.Status}}'   # app and mongodb (healthy), mongo-express Up

### Bootstrap

    docker compose --profile tools up -d --remove-orphans

---

## Step 1: Exit codes

**Do**

    docker run --name docker-lab-exit alpine:3.25 sh -c 'exit 3'
    docker inspect docker-lab-exit --format 'exit={{.State.ExitCode}}'
    docker rm docker-lab-exit

    docker run --name docker-lab-exit alpine:3.25 nosuchcommand
    docker inspect docker-lab-exit --format 'exit={{.State.ExitCode}} error={{.State.Error}}'
    docker rm docker-lab-exit

    docker run --name docker-lab-exit alpine:3.25 sh -c 'echo going; sleep 1; echo gone >&2; exit 1'
    docker logs docker-lab-exit
    docker rm docker-lab-exit

**Expect**

- `exit=3`.
- `exit=127 error=... exec: "nosuchcommand": executable file not found in $PATH`.
- `going` and `gone`: logs survive the process; they go away with the
  container.

**Why**

The exit code is the first clue:

| Code | Usually means |
|---|---|
| 0 | Finished normally |
| 1, 2, ... | The program reported an error (read its logs) |
| 126 | The command exists but cannot be executed (permissions) |
| 127 | Command not found (typo, missing in a minimal image) |
| 137 | Killed with SIGKILL (128 + 9): `docker kill`, a stop timeout, or out of memory (Session 9) |
| 143 | Ended by SIGTERM (128 + 15): a clean `docker stop` |

`docker inspect --format '{{.State}}'` holds the rest: `OOMKilled`,
`Error`, start and finish times.

---

## Step 2: Logs

**Do**

    docker compose logs app --tail 3 --timestamps
    docker compose logs app --since 1m | wc -l
    docker compose logs -f app

Open <http://localhost:3000> in the browser while `-f` runs, then press
Ctrl-C.

**Expect**

- Three lines with timestamps: `GET /healthz 200` every 10 seconds, the
  healthcheck calling the app.
- A handful of lines for the last minute.
- `-f` prints new lines as they come: `GET /` and `GET /items` from the
  browser.

**Why**

`--since`, `--until`, `--tail` and `--timestamps` work on `docker logs`
too. The lines come from the app's standard output and error, kept by
Docker's logging driver (`json-file` by default, rotated with
`--log-opt max-size`). Healthchecks show up in the app's access log:
expect them in yours.

---

## Step 3: Why docker stop can take 10 seconds

**Do**

    docker run -d --name docker-lab-pid1 -e MONGO_HOST=x -e MONGO_PORT=1 -e MONGO_DB=t docker-lab-app:compose
    sleep 2
    time docker stop -t 10 docker-lab-pid1
    docker inspect docker-lab-pid1 --format 'exit={{.State.ExitCode}}'
    docker rm docker-lab-pid1

    docker run -d --init --name docker-lab-pid1 -e MONGO_HOST=x -e MONGO_PORT=1 -e MONGO_DB=t docker-lab-app:compose
    sleep 2
    time docker stop -t 10 docker-lab-pid1
    docker inspect docker-lab-pid1 --format 'exit={{.State.ExitCode}}'
    docker rm docker-lab-pid1

Then apply it to the project: read `init: true` in this folder's `compose.yaml`.

    docker compose --profile tools up -d --remove-orphans
    docker compose top app

**Expect**

- Without `--init`: about **10 seconds**, `exit=137`.
- With `--init`: well under a second, `exit=143`.
- `top`: `/sbin/docker-init -- node server.js` and, as its child,
  `node server.js`.

**Why**

`docker stop` sends SIGTERM, waits for the timeout, then sends SIGKILL.
Linux gives **PID 1** special treatment: signals it has no handler for are
ignored. Node.js installs no SIGTERM handler, so as PID 1 it ignores the
polite request and is killed 10 seconds later: slow deploys, and no chance
to finish requests. A tiny init process (tini, built into Docker as
`--init` / `init: true`) runs as PID 1, forwards signals, and reaps zombie
processes. The other fix is a SIGTERM handler in the app itself.

---

## Step 4: Debug from a second container

**Do**

    docker run --rm --network container:docker-lab-app-1 alpine:3.25 wget -qO- localhost:3000/healthz
    docker run --rm --pid container:docker-lab-app-1 alpine:3.25 ps
    docker run --rm --network container:docker-lab-app-1 alpine:3.25 \
      sh -c 'grep nameserver /etc/resolv.conf; nslookup mongodb | grep Address | tail -1'

**Expect**

- `{"status":"ok"}`: `localhost` is the app's own network namespace.
- The app's processes: `docker-init` as PID 1, `node server.js`, and the
  debugging `ps`.
- `nameserver 127.0.0.11` (Docker's DNS) and `mongodb`'s address.

**Why**

A container is a set of Linux namespaces. `--network container:X` and
`--pid container:X` put a new container into X's network and process
namespaces, with **its own** tools. That is how you debug a distroless
image (Session 4) or any image without `curl`, `ps` or a shell: bring the
tools with you, change nothing in the image. Larger toolboxes exist for
this, such as `nicolaka/netshoot`.

---

## Step 5: The whole picture

**Do**

    docker stats --no-stream
    docker system df
    docker compose cp app:/usr/src/app/package.json /tmp/package.json && head -3 /tmp/package.json
    docker events --since 5m --until 0s --filter container=docker-lab-app-1 --format '{{.Action}}' | sort | uniq -c

**Expect**

- CPU and memory per container: the app about 35 MiB, MongoDB about 115 MiB.
- Space used by images, containers, volumes and build cache, with how much
  is reclaimable.
- The first lines of the app's `package.json`, copied out of the container.
- Counts of `start`, `kill`, `die`, `health_status: healthy`,
  `exec_create: wget ...` (the healthchecks)...

**Why**

`stats` answers "who uses the resources", `system df` "where did my disk
go" (`docker system prune` reclaims it), `cp` gets files out (or in)
without a shell, and `events` is Docker's own log of everything that
happened to a container: when it died, how often it restarted, when its
health changed.

---

## End of Session 8: checkpoint

- [ ] `docker compose top app` shows `docker-init` as the parent of `node`
- [ ] `docker compose ps` shows `app` and `mongodb` `(healthy)`

## Cleanup

    docker rm -f docker-lab-exit docker-lab-pid1 2>/dev/null
    rm -f /tmp/package.json

Keep the project running for Session 9.

---

## Troubleshooting

| Symptom | Check |
|---|---|
| `Conflict. The container name "/docker-lab-exit" is already in use` | A previous run was not removed: `docker rm docker-lab-exit` |
| `docker stop` without `-t` is faster than 10 s | Some setups use a shorter default: `-t 10` makes it explicit |
| `cannot join network namespace of a non running container` | The target container must be running |
| `docker logs` is empty | The program logs to a file instead of stdout/stderr, or it never started (check the exit code) |
| `docker events` waits forever | Without `--until`, it streams new events: add `--until 0s`, or press Ctrl-C |

## Done when you can, without looking

- [ ] read a container's exit code and error, and say what 0, 1, 127, 137 and 143 mean
- [ ] follow logs from a given time, with timestamps
- [ ] explain why `node` as PID 1 makes `docker stop` slow, and fix it two ways
- [ ] debug a container from another container sharing its network or processes
- [ ] find what uses CPU, memory and disk, and what happened to a container and when

## Stretch ideas

- Add a SIGTERM handler to `../app/server.js` that closes the HTTP server
  and the MongoDB connection, then exits. Remove `init: true` and time
  `docker compose stop app` again.
- Add `logging: {driver: json-file, options: {max-size: "1m", max-file: "3"}}`
  to the app service.
- `docker inspect docker-lab-app-1 | jq '.[0].State'`: read every field.
