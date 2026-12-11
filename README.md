# 🐳 Docker Lab Notes

Hands-on Docker labs that run **entirely on your laptop**. Twelve sessions
take one small app (Node.js/Express + MongoDB) from a single `docker run`
to a hardened, scanned, multi-platform image: images and containers,
networks and volumes, Dockerfiles, multi-stage builds, registries, Compose,
healthchecks, debugging, resource limits, security hardening, vulnerability
scanning and buildx.

Every step shows the command, the output to expect, and why it behaves that
way. Every output was checked on a real machine.

Notes from my own learning path. Not perfect, but hopefully useful. Issues and PRs welcome!

## The labs

| # | Lab | What you learn |
|---|-----|----------------|
| 1 | [`01-images-containers`](01-images-containers/) | Images vs. containers, tags and digests, ports, `exec`, `logs`, `diff`, the container lifecycle, PID 1 |
| 2 | [`02-networks-volumes`](02-networks-volumes/) | Why the default bridge has no DNS, user-defined networks, named and anonymous volumes, bind mounts, a backup with `mongodump` |
| 3 | [`03-dockerfile`](03-dockerfile/) | Instructions, layers and the build cache, `.dockerignore`, `ENTRYPOINT` vs. `CMD`, environment variables |
| 4 | [`04-multi-stage-builds`](04-multi-stage-builds/) | Comparing base images (full, slim, alpine, distroless), multi-stage builds, `--target`, images without a shell |
| 5 | [`05-registries`](05-registries/) | A local registry, tags that move, pulling by digest, a `Makefile` for build, push and run, Docker Hub |
| 6 | [`06-compose`](06-compose/) | Services, the project's network and volumes, `.env`, `up` / `down` / `logs` / `exec`, what `up` recreates |
| 7 | [`07-compose-healthchecks`](07-compose-healthchecks/) | Healthchecks, `depends_on` with `service_healthy`, restart policies, profiles, override files for dev and prod |
| 8 | [`08-debugging`](08-debugging/) | Exit codes, logs, signals and PID 1 (`init`), debugging a container without a shell, `stats`, `events`, `system df` |
| 9 | [`09-resource-limits`](09-resource-limits/) | Memory limits and the OOM killer, CPU and process limits, the cgroup files behind them, limits in Compose |
| 10 | [`10-security-hardening`](10-security-hardening/) | Non-root users, a read-only filesystem, dropped capabilities, Compose secrets, MongoDB with authentication and a least-privilege user |
| 11 | [`11-image-scanning`](11-image-scanning/) | Trivy: image and lock-file scans, whose vulnerabilities they are, a CI gate, an SBOM, Dockerfile misconfigurations |
| 12 | [`12-buildx-multiarch`](12-buildx-multiarch/) | buildx builders, one tag for `amd64` and `arm64`, image indexes, emulation, cache mounts |

Suggested order: follow the numbers. Each session starts where the
previous one ended (its README says what it expects running), and has a
**Bootstrap** section to start there from scratch.

Sessions 1 to 5 use plain `docker` commands; Sessions 6 to 10 grow one
Compose project, `docker-lab`, one file at a time; Sessions 11 and 12 work
on the images.

Test yourself afterwards with the [interactive quiz](quiz/): open
`quiz/index.html` in a browser.

## The app

Every session uses the same app, in [`app/`](app/): a small Express API
that stores items in MongoDB, with a web page, Swagger docs on `/api-docs`
and a health endpoint on `/healthz`. You do not need to know Node.js or
MongoDB: the app is there so you can focus on Docker.

```text
   your browser / curl
         │ :3000
   ┌─────▼─────┐         ┌──────────┐         ┌───────────────┐
   │    app    ├────────►│ MongoDB  │◄────────┤ Mongo Express │ :8081
   └───────────┘  27017  └────┬─────┘         └───────────────┘
                              │
                        volume: the data
```

The Dockerfile in `app/` is the finished one. Sessions 3, 4, 11 and 12
keep their own Dockerfiles next to their README, and build the same
`app/` folder with `-f`.

## Ports

| Port | Service | Sessions |
|---|---|---|
| 8088 | nginx | 1 |
| 3000 | The app (`/`, `/items`, `/healthz`, `/api-docs`) | 3, 4, 6 to 11 |
| 8081 | Mongo Express (user `admin`) | 2, 3, 6 to 9 |
| 3001 | The distroless app | 4 |
| 3002 | The app pulled from the registry | 5 |
| 5001 | The local registry | 5, 12 |

The registry uses **5001**, not 5000: on macOS, port 5000 belongs to
AirPlay Receiver.

## Prerequisites

- [Docker Desktop](https://docs.docker.com/desktop/) (or Docker Engine) with
  Compose **2.24 or later** (Session 7 uses `!override`) and buildx
- `curl` and [`jq`](https://jqlang.org/) (`brew install jq`)
- `make` (Session 5; on Windows use WSL or Git Bash)
- `openssl` (Session 10, to generate passwords)
- A Docker Hub account: only for an optional step of Session 5

Quick check:

```bash
docker version --format '{{.Server.Version}}'
docker compose version     # v2.24 or later
docker buildx version
jq --version
```

Every image is pinned to a version (`node:22-alpine`, `mongo:8.0`,
`mongo-express:1.0.2`, `registry:3.1.4`, `aquasec/trivy:0.77.0`), so the
outputs in the READMEs stay true. Sizes and vulnerability counts still
drift as base images are rebuilt: the pattern is what matters.

## Before you start

- **Run each session from its own directory.** The READMEs use relative
  paths (`../app`) from there.
- **Names start with `docker-lab`.** Containers, networks, volumes and
  images of these labs are easy to find (`docker ps -a --filter name=docker-lab`)
  and to remove. Session 12's Cleanup removes all of them.
- **Passwords are lab passwords.** The `.env` files of Sessions 6 to 9 hold
  demo values and are committed on purpose. Session 10 generates real
  random ones into `10-security-hardening/secrets/`, which git ignores.
- **Windows:** the commands use bash line breaks (`\`): use WSL or Git Bash.
- **Nothing works at all?** Make sure Docker Desktop (or the Docker service)
  is running: `docker info`.

## Repository structure

```text
.
├── 01-images-containers/
├── 02-networks-volumes/
├── 03-dockerfile/            # Dockerfile, Dockerfile.naive and their .dockerignore files
├── 04-multi-stage-builds/    # Dockerfile.full, Dockerfile.slim, the distroless Dockerfile
├── 05-registries/            # Makefile
├── 06-compose/               # compose.yaml, .env
├── 07-compose-healthchecks/  # plus compose.override.yaml and compose.prod.yaml
├── 08-debugging/
├── 09-resource-limits/
├── 10-security-hardening/    # plus make-secrets.sh and mongo-init.js
├── 11-image-scanning/        # trivy wrapper, a slimmed Dockerfile
├── 12-buildx-multiarch/      # Dockerfile with a cache mount
├── app/                      # the Node.js + MongoDB app, and its Dockerfile
├── quiz/                     # interactive quiz on all twelve sessions
├── LICENSE
└── README.md
```

## The quiz

An interactive quiz on the twelve sessions: true/false, multiple choice,
matching, and typing real commands. Plain HTML, CSS and JavaScript: **no
build step, no npm install.** See [`quiz/README.md`](quiz/README.md).

## Remove everything

Each session's **Cleanup** removes what that session started, but keeps
the images it pulled, because the next session uses them again. When you
finish the series, or need the disk space back, this removes everything
the sessions created. Any session pulls or builds what it needs again.

```bash
# containers, volumes and networks (all named docker-lab...)
docker ps -aq --filter name=docker-lab | xargs docker rm -f
docker volume ls -q --filter name=docker-lab | xargs docker volume rm
docker network ls -q --filter name=docker-lab | xargs docker network rm
docker buildx rm docker-lab-builder
docker volume prune -f            # unused unnamed volumes: MongoDB leaves one per removed container

# images the sessions built
docker image ls --format '{{.Repository}}:{{.Tag}}' | grep docker-lab-app | xargs docker image rm

# images the sessions pulled
docker image rm alpine:3.25 mongo:8.0 mongo-express:1.0.2 nginx:1.30-alpine registry:3.1.4 \
  node:22-alpine node:22-slim node:22 gcr.io/distroless/nodejs22-debian12:nonroot \
  aquasec/trivy:0.77.0 moby/buildkit:buildx-stable-1

# build cache
docker builder prune -af
```

Notes:

- An error such as `No such image` or `requires at least 1 argument` only
  means that thing is already gone.
- `node:22-alpine`, `mongo:8.0`, `alpine:3.25` and `registry:3.1.4` are
  also used by my other lab repos: leave them if you go on with one.
- `docker volume prune` and `docker builder prune` act on the whole
  machine, not only on these labs: volumes still used by a container are
  kept, but all build cache goes.

Check: `docker ps -a`, `docker volume ls` and `docker image ls` show
nothing named `docker-lab`.

## License

[MIT](LICENSE)
