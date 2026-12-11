# Session 10: Security hardening

**Work from this directory:** `cd 10-security-hardening`

**Goal:** limit what an attacker gets if they break into the app. You run
the app as a **non-root user** with a **read-only** file system and **no
Linux capabilities**, give MongoDB **authentication** with a separate,
least-privilege user for the app, keep the passwords out of environment
variables with **Compose secrets**, and publish only what must be
reachable, only on `127.0.0.1`.

**Starting state:** Session 9's project running.
**Ending state:** the hardened project running: app on
<http://127.0.0.1:3000>, MongoDB with `--auth` and a new volume
`docker-lab_mongo-data-auth`. Mongo Express is gone.

| File | What it is |
|---|---|
| `compose.yaml` | The hardened project: read every comment |
| `make-secrets.sh` | Creates random passwords in `secrets/` (gitignored) |
| `mongo-init.js` | Run once by the `mongo` image: creates the app's user |
| `.env` | Names and ports only: no passwords |

## Golden rule

**Assume the app will be broken into, and decide now what the attacker
gets.** Each control below removes something: root, write access, kernel
powers, other databases, a port.

## Prerequisites

    openssl version

---

## Starting checks

    docker compose ps --format '{{.Service}} {{.Status}}'   # app and mongodb (healthy)

### Bootstrap

    ./make-secrets.sh
    docker compose up -d --build --remove-orphans

---

## Step 1: Secrets as files

**Do**

    ./make-secrets.sh
    ./make-secrets.sh
    ls -l secrets/
    docker compose up -d --build --remove-orphans

Wait until `docker compose ps` shows both services `(healthy)`, then:

    docker compose logs app | grep Connected
    docker inspect docker-lab-app-1 --format '{{range .Config.Env}}{{println .}}{{end}}' | grep MONGO
    docker compose exec app ls -l /run/secrets

**Expect**

- The first run: `created secrets/mongo_root_password` and
  `created secrets/mongo_app_password`. The second run: nothing.
- Two files, `-rw-------`.
- `up` removes `mongo-express` (no longer in the file) and starts MongoDB
  on a new volume, then the app.
- `Connected to MongoDB database: testdb`.
- `MONGO_USERNAME=appuser` and `MONGO_PASSWORD_FILE=/run/secrets/mongo_app_password`:
  no password.
- `mongo_app_password`, readable by `node` only.

**Why**

Environment variables leak: `docker inspect` shows them to anyone who can
talk to Docker, child processes inherit them, crash reports and debug pages
print them. A **secret** is a file mounted at `/run/secrets/<name>`; the
environment only says where it is. The `mongo` image reads
`MONGO_INITDB_ROOT_PASSWORD_FILE`, and the app reads `MONGO_PASSWORD_FILE`
(`../app/config/db.js`).

MongoDB creates users only when its data folder is empty, so this session
uses a new volume. Session 6–9's data stays in `docker-lab_mongo-data`.

---

## Step 2: The app, locked down

**Do**

    docker compose exec app whoami
    docker compose exec app sh -c 'touch /usr/src/app/hacked; touch /tmp/ok && echo tmp-writable'
    docker compose exec app grep -E 'CapEff|NoNewPrivs' /proc/1/status
    docker compose exec -u root app chown root /tmp/ok
    docker compose ps app --format '{{.Ports}}'

**Expect**

- `node`.
- `touch: /usr/src/app/hacked: Read-only file system`, then `tmp-writable`.
- `CapEff: 0000000000000000` and `NoNewPrivs: 1`.
- `chown: /tmp/ok: Operation not permitted`: **even root** cannot.
- `127.0.0.1:3000->3000/tcp`.

**Why**

| Control | What an attacker loses |
|---|---|
| `USER node` (in `../app/Dockerfile`) | Root inside the container, and with it most ways to attack the kernel |
| `read_only: true` + `tmpfs: /tmp` | Changing the app's code or dropping tools into it; only `/tmp` is writable, in memory |
| `cap_drop: [ALL]` | The kernel powers root normally has: changing file owners, binding low ports, network tricks... |
| `no-new-privileges` | Gaining privileges through setuid programs such as `su` |
| `127.0.0.1:` in `ports` | Reachability from other machines on your network |
| Limits (Session 9) | Taking the host down with it |

The app needs none of these powers, so it works exactly as before. Root in
a container without capabilities is still more dangerous than a normal
user (files owned by root, a kernel bug), which is why both are used.

---

## Step 3: A database with least privilege

**Do**

    docker compose exec mongodb mongosh testdb --quiet --eval 'db.items.find().toArray()'
    cat secrets/mongo_app_password
    docker compose exec mongodb mongosh testdb --quiet -u appuser --authenticationDatabase testdb --password \
      --eval 'db.items.insertOne({name: "written as appuser"}).acknowledged'
    docker compose exec mongodb mongosh admin --quiet -u appuser --authenticationDatabase testdb --password \
      --eval 'db.system.users.find().toArray()'
    curl -s localhost:3000/items

Paste the app password when asked.

**Expect**

- `MongoServerError: Command find requires authentication`.
- `true`: `appuser` can write to `testdb`.
- `MongoServerError: not authorized on admin to execute command`: it
  cannot read other databases.
- `[{"name":"written as appuser",...}]` through the app.

**Why**

`--auth` turns anonymous access off. `mongo-init.js` creates `appuser` with
the single role `readWrite` on `testdb`; the root account is only for
administration and is never given to the app. If the app is broken into,
the attacker gets one database, not the server. MongoDB has **no**
published port: only containers on the project's network can reach it at
all.

`--password` without a value asks for it, so it does not end up in your
shell history or in the process list.

---

## End of Session 10: checkpoint

- [ ] `docker compose ps` shows `app` and `mongodb` `(healthy)`
- [ ] `docker inspect docker-lab-app-1` shows no password anywhere
- [ ] `git status` does not list `secrets/`

## Cleanup

Keep the project for Session 11 (it scans the app's image). To stop here:

    docker compose down          # add -v to delete the data and the users
    rm -r secrets                # new passwords next time: needs "down -v" too

---

## Troubleshooting

| Symptom | Check |
|---|---|
| `Authentication failed` in the app logs | The secrets changed after the volume was created: `docker compose down -v`, then `up` again |
| `EACCES: permission denied, open '/run/secrets/...'` | On Linux, file secrets keep the host file's owner and mode: `chmod 644 secrets/*`, or use `uid`/`mode` in the long secret syntax |
| `secret "mongo_root_password" ... no such file` | Run `./make-secrets.sh` first |
| The app crashes writing a file | Something writes outside `/tmp`: add a `tmpfs` or a volume for that path |
| MongoDB unhealthy | `docker compose logs mongodb`; the init script runs only on an empty volume |

## Done when you can, without looking

- [ ] run a container as a non-root user, and say where that is set
- [ ] make a container's file system read-only, with a writable `/tmp`
- [ ] drop all capabilities and block privilege escalation
- [ ] explain why environment variables are a poor place for passwords, and use secrets instead
- [ ] give an app its own database user with only the rights it needs
- [ ] publish a port on `127.0.0.1` only, or not at all

## Stretch ideas

- Run `docker scout quickview` or Session 11's scanner on the image, before
  and after `npm audit fix`.
- Add `user: "999:999"` and `cap_drop: [ALL]` to MongoDB. What breaks, and
  which capabilities does the image's entrypoint need back?
- Add Mongo Express back in a `tools` profile, bound to `127.0.0.1`, with
  its own read-only MongoDB user.
