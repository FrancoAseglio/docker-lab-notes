# 🐳 Docker Lab Notes

Hands-on Docker labs, built step by step. Each lab runs the **same small app**
(Node.js/Express + MongoDB + Mongo Express) in a different way, so you can see
what changes when you move from raw commands to Compose to a hardened setup.

Notes from my own learning path. Not perfect, but hopefully useful. Issues and PRs welcome!

## The labs

| # | Lab | What you learn | How you run it |
|---|-----|----------------|----------------|
| 1 | [`1-commands-lab`](1-commands-lab/) | Networks, volumes, `docker build`, `docker run` | Commands in [`cmd.md`](1-commands-lab/cmd.md) |
| 2 | [`2-container-registry-lab`](2-container-registry-lab/) | Tagging and pushing images to Docker Hub | `make` targets |
| 3 | [`3-compose-lab`](3-compose-lab/) | Multi-container setup with Docker Compose and `.env` | `docker compose up -d` |
| 4 | [`4-sec-lab`](4-sec-lab/) | Non-root user, MongoDB auth, least-privilege DB user | `docker compose up -d` |

Suggested order: 1 → 2 → 3 → 4. Lab 2's Docker Hub push is optional;
you can build and run locally without an account.
Each lab folder has its own README, with steps to **verify it works**
and an **if something goes wrong** section.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) (with the Compose plugin)
- A terminal and basic command-line comfort (running commands in a folder and reading their output)
- `make` (lab 2 only; on Windows use WSL or Git Bash)
- A Docker Hub account (lab 2 only, if you want to push)

Quick check:

```bash
docker --version
docker compose version
```

## How to work through the labs

You do not need to know Node.js or MongoDB: the app is provided so you can focus on Docker.
Start with Lab 1, run one section at a time, and check the verification steps before cleaning up.
As you go, notice which resources belong to Docker (images, containers, networks, and volumes)
and which ports let your computer reach a container. The [quiz](quiz/) is there to review those
ideas after trying the labs.

## Things to know before you start

- **Run one lab at a time.** All labs use the same ports (`3000`, `8081`, `27017`)
  and the same container names. Clean up a lab before starting the next one.
- **Lab 2 pushes to Docker Hub.** In the [`Makefile`](2-container-registry-lab/Makefile),
  change `DOCKER_USER` to your own username and run `docker login` first. The push is optional;
  `make docker-build docker-run` stays local.
- **Lab 4: change all demo passwords.** Edit the `change-me-*` values and the Mongo Express
  `ME_CONFIG_BASICAUTH_PASSWORD` value in [`4-sec-lab/.env`](4-sec-lab/.env) before running.
- The lab `.env` files are tracked demo files. If you replace demo values for local practice,
  do not commit any real or personal credentials.
- **Credentials here are for local learning only.** Don't reuse them anywhere real.
- Every lab contains its own copy of the `app/` folder, so each one works on its own.
- **Windows:** labs 3 and 4 (Compose) work as they are. The commands in lab 1 use bash
  line breaks (`\`), so use Git Bash or WSL, or put each command on one line.
- **Nothing works at all?** Make sure Docker Desktop (or the Docker service) is running.

## Repo structure

```text
.
├── 1-commands-lab/             # Plain docker commands (see cmd.md)
├── 2-container-registry-lab/   # Makefile + Docker Hub workflow
├── 3-compose-lab/              # docker-compose.yaml + .env
├── 4-sec-lab/                  # Compose + security hardening
├── quiz/                       # Repo based interactive quiz
├── LICENSE
└── README.md
```

Inside each lab, `app/` holds the Node.js source and the `Dockerfile`.

## The Quiz application
An interactive quiz for the labs in this repo: true/false, multiple choice, matching, and typing
real commands. Plain HTML, CSS and JavaScript. **No build step, no npm install.**
For more info check [`quiz`](quiz/README.md)

## License

[MIT](LICENSE)
