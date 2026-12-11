# Session 5: Registries, tags and digests

**Work from this directory:** `cd 05-registries`

**Goal:** get your image off your laptop the way every server and pipeline
receives it: through a **registry**. You run a private registry locally,
tag and push the app, pull it back, read the registry's API, and see the
difference between a **tag** (a label someone can move) and a **digest**
(the content itself). Then a Makefile packages the routine, and pushing to
Docker Hub instead is one variable away.

**Starting state:** Session 3's image `docker-lab-app:1.0`, and Session 2's
network and MongoDB running.
**Ending state:** the registry `docker-lab-registry` running on
`localhost:5001`, holding `docker-lab-app:1.0` and `1.1`. Session 12 pushes
to it again.

## Golden rule

**Deploy by digest, or by a tag you never reuse.** A tag like `latest` or
`1.0` can be pushed again with different content; a digest cannot change.

## Prerequisites

    make --version | head -1

Port **5001** must be free. (Not 5000: macOS uses it for AirPlay.)

---

## Starting checks

    docker image ls docker-lab-app:1.0          # present
    curl -s localhost:5001/v2/ || echo "no registry yet"

### Bootstrap

    make registry
    docker tag docker-lab-app:1.0 localhost:5001/docker-lab-app:1.0
    docker push localhost:5001/docker-lab-app:1.0

---

## Step 1: A registry of your own

**Do**

    docker run -d --name docker-lab-registry -p 5001:5000 \
      -v docker-lab-registry-data:/var/lib/registry --restart unless-stopped registry:3.1.4
    curl -s localhost:5001/v2/_catalog

**Expect**

- `{"repositories":[]}`.

**Why**

A registry is a web service that stores layers and manifests. Docker Hub,
GitHub Container Registry, AWS ECR and Harbor all speak the same API (the
OCI distribution spec); `registry:3` is its reference implementation, in
one container. `--restart unless-stopped` brings it back when Docker
restarts, and the volume keeps the pushed images.

---

## Step 2: Tag and push

**Do**

    docker tag docker-lab-app:1.0 localhost:5001/docker-lab-app:1.0
    docker push localhost:5001/docker-lab-app:1.0
    curl -s localhost:5001/v2/_catalog
    curl -s localhost:5001/v2/docker-lab-app/tags/list
    docker push localhost:5001/docker-lab-app:1.0

**Expect**

- The first push: a few `Pushed` lines, then `1.0: digest: sha256:...
  size: ...`.
- `{"repositories":["docker-lab-app"]}` and `{"name":"docker-lab-app","tags":["1.0"]}`.
- The second push: every layer `Layer already exists`.

**Why**

An image's **name says where it lives**: `localhost:5001/docker-lab-app:1.0`
is registry `localhost:5001`, repository `docker-lab-app`, tag `1.0`.
Without a registry part, Docker assumes Docker Hub (`docker.io/library/...`
for official images). `docker tag` adds a name; it copies nothing.

The registry stores layers by digest, so a push only uploads what it does
not have yet. Images that share a base share its layers in the registry too.

---

## Step 3: Pull it back, by tag and by digest

**Do**

    docker image rm localhost:5001/docker-lab-app:1.0
    docker pull localhost:5001/docker-lab-app:1.0
    docker image ls --digests localhost:5001/docker-lab-app

Write the digest down (`sha256:...`). Now push **another image** under the
same tag, as someone could by mistake:

    docker tag docker-lab-app:distroless localhost:5001/docker-lab-app:1.0
    docker push localhost:5001/docker-lab-app:1.0
    docker image rm localhost:5001/docker-lab-app:1.0
    docker pull localhost:5001/docker-lab-app@<the digest you wrote down>
    docker run --rm --entrypoint sh localhost:5001/docker-lab-app@<the digest> -c 'cat /etc/alpine-release'

Put the right image back under `1.0`:

    docker tag docker-lab-app:1.0 localhost:5001/docker-lab-app:1.0
    docker push localhost:5001/docker-lab-app:1.0

**Expect**

- The pull: `Status: Downloaded newer image for localhost:5001/docker-lab-app:1.0`.
- The distroless push prints a **different** digest for `1.0`: the tag moved.
- Pulling by the old digest still works, and the image is still the Alpine
  one: `3.25.0`.
- After the last push, `1.0` points at the original digest again.

**Why**

Anyone who deployed `docker-lab-app:1.0` before and after the second push
got two different programs under one name. A digest names the content
itself: it cannot be moved, only deleted. Kubernetes manifests, Compose
files and CI pipelines that pin `image@sha256:...` always get exactly what
was tested. Many registries can also mark tags **immutable**.

---

## Step 4: A Makefile for the routine

Read `Makefile`. `REGISTRY`, `IMAGE` and `VERSION` are variables you can
override on the command line.

**Do**

    make help
    make push
    make clean
    make pull
    make run
    sleep 3
    curl -s localhost:3002/healthz
    docker exec docker-lab-app-1.1 whoami
    curl -s localhost:5001/v2/docker-lab-app/tags/list
    make clean

**Expect**

- The list of targets.
- `make push` builds `localhost:5001/docker-lab-app:1.1` and pushes it.
- `{"status":"ok"}` on port 3002.
- `node`: unlike `1.0`, this image does not run as root.
- `{"name":"docker-lab-app","tags":["1.0","1.1"]}`.

**Why**

`make build` uses the app's own `../app/Dockerfile`, which adds `USER node`
(Session 10 explains it), so `1.1` is a genuinely new version: a new tag,
not a reused one.

To push to Docker Hub instead (optional, needs an account):

    docker login
    make push REGISTRY=docker.io/<your-docker-hub-user>

The image is then public at `hub.docker.com/r/<your-user>/docker-lab-app`
unless you make the repository private.

---

## End of Session 5: checkpoint

- [ ] `curl -s localhost:5001/v2/docker-lab-app/tags/list` shows `1.0` and `1.1`
- [ ] `docker ps --filter name=docker-lab-registry` shows the registry `Up`

## Cleanup

Session 6 starts the app with Compose: remove the hand-made containers of
Sessions 2–3 (the registry stays):

    docker rm -f docker-lab-app docker-lab-mongo docker-lab-mongo-express
    docker network rm docker-lab-network
    docker volume rm docker-lab-mongo-data
    rm -rf ../02-networks-volumes/backup

To remove the registry too (Session 12 needs it):

    docker rm -f docker-lab-registry
    docker volume rm docker-lab-registry-data

---

## Troubleshooting

| Symptom | Check |
|---|---|
| `Bind for 0.0.0.0:5000 failed` | You used 5000, which macOS AirPlay takes. The lab uses 5001 |
| `http: server gave HTTP response to HTTPS client` | A registry other than `localhost` needs TLS, or an `insecure-registries` entry in Docker's settings |
| `denied: requested access to the resource is denied` (Docker Hub) | Run `docker login`, and use your own user name in `REGISTRY` |
| `manifest unknown` | That tag or digest is not in the registry: check `tags/list` |
| `make: *** missing separator` | A recipe line starts with spaces instead of a tab |

## Done when you can, without looking

- [ ] explain what each part of `localhost:5001/docker-lab-app:1.0` means
- [ ] run a local registry, tag an image for it and push
- [ ] list a registry's repositories and tags with `curl`
- [ ] explain why a second push of the same image uploads nothing
- [ ] show that a tag can move and a digest cannot, and pull by digest
- [ ] push the same image to another registry by changing only its name

## Stretch ideas

- `docker buildx imagetools inspect localhost:5001/docker-lab-app:1.0`:
  the manifest, its layers and platforms. Session 12 pushes an image with
  two platforms.
- Run the registry with basic auth (`htpasswd`), and `docker login localhost:5001`.
- Tag a build with the Git commit as well: `VERSION=$(git rev-parse --short HEAD)`.
