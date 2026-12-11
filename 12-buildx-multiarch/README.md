# Session 12: One image for every platform, with buildx

**Work from this directory:** `cd 12-buildx-multiarch`

**Goal:** build the app once, for both Intel/AMD (`linux/amd64`) and ARM
(`linux/arm64`) machines, and push it under a single tag. You create your
own **buildx builder**, push a **multi-platform image** (an image index),
look inside it, see what happens when you run a platform your machine
cannot execute, and keep npm's downloads in a **cache mount** so that a
rebuild does not download them again.

**Starting state:** the local registry `docker-lab-registry` running on
`localhost:5001` (Session 5).
**Ending state:** nothing left: this is the last session, and its Cleanup
removes everything the series created.

| File | What it is |
|---|---|
| `Dockerfile` | The app's image, with a cache mount for npm and an `NPM_LOGLEVEL` build argument |
| `Dockerfile.dockerignore` | What stays out of the build context |

Apple Silicon Macs are `arm64`; most cloud servers and older PCs are
`amd64`. The outputs below come from an Apple Silicon Mac: on an Intel or
AMD machine, swap the two.

## Golden rule

**One tag, every platform.** The tag points to an index; each machine
pulls the variant made for it. Never publish separate `-arm64` and
`-amd64` tags for people to choose from.

## Prerequisites

    docker buildx version        # v0.20 or newer

---

## Starting checks

    curl -s localhost:5001/v2/_catalog        # {"repositories":["docker-lab-app"]}

### Bootstrap

    make -C ../05-registries registry

---

## Step 1: Your own builder

**Do**

    docker buildx ls

Then create a builder of your own, and start it:

    docker buildx create --name docker-lab-builder \
      --driver docker-container --driver-opt network=host
    docker buildx inspect --bootstrap docker-lab-builder

**Expect**

- `ls` shows `default` (and on Docker Desktop, `desktop-linux`): builders
  of the `docker` driver, built into the engine
- `inspect --bootstrap` pulls `moby/buildkit` and starts the container
  `buildx_buildkit_docker-lab-builder0`; `Status: running`

**Why**

A builder is the BuildKit that runs your builds. The built-in one lives
inside the engine and can only run steps for the platforms the engine can
execute: ask it for a foreign platform without an emulator set up, and
the first `RUN` fails with `exit code: 255`. The `docker-container`
driver runs BuildKit in its own container, which ships its own emulators
for the platforms your CPU cannot run. `network=host` lets that container
reach `localhost:5001`.

---

## Step 2: Build for two platforms, push one tag

**Do**

    docker buildx build --builder docker-lab-builder \
      --platform linux/amd64,linux/arm64 \
      -t localhost:5001/docker-lab-app:1.2 --push \
      -f Dockerfile ../app

**Expect**

- the steps run twice, prefixed `[linux/amd64 ...]` and `[linux/arm64 ...]`
- about 25 seconds the first time; the `npm ci` of the foreign platform
  is the slow part
- at the end: `exporting manifest list sha256:...` and `pushing manifest`

**Why**

The builder runs each `RUN` in the target platform's environment: the
`amd64` one goes through emulation (QEMU), so `npm ci` takes about five
times longer there. Nothing lands in `docker image ls`: with `--push`,
the result goes straight to the registry. Without `--push` or `--load`,
a multi-platform build stays in the builder's cache only.

---

## Step 3: Look inside the tag

**Do**

    docker buildx imagetools inspect localhost:5001/docker-lab-app:1.2
    curl -s localhost:5001/v2/docker-lab-app/tags/list

**Expect**

    MediaType: application/vnd.oci.image.index.v1+json
    Manifests:
      ... Platform: linux/amd64
      ... Platform: linux/arm64
      ... Platform: unknown/unknown     (attestation-manifest)
      ... Platform: unknown/unknown

and the tags `["1.0","1.1","1.2"]`.

**Why**

The tag `1.2` points to an **index**: a list of one manifest per
platform, each with its own digest and layers. `docker pull` reads the
list and picks the entry that matches the machine. The `unknown/unknown`
entries are **attestations** BuildKit adds by default: the provenance of
each variant (how and from what it was built).

---

## Step 4: Run your platform, and the other one

**Do**

The image's entrypoint is `node`, so the arguments replace `server.js`:

    docker run --rm localhost:5001/docker-lab-app:1.2 -e 'console.log(process.arch)'
    docker run --rm --platform linux/amd64 localhost:5001/docker-lab-app:1.2 -e 'console.log(process.arch)'

**Expect**

- the first: `arm64`
- the second: either `x64`, or `exec /usr/local/bin/node: exec format error`

**Why**

Same tag, two different images: Docker pulled the variant for your
platform, and `--platform` asks for the other one. Whether it runs depends
on your engine, not on the image. The builder brought its own emulator;
the engine only has one if it is set up (on Docker Desktop: **Settings >
General > Use Rosetta for x86_64/amd64 emulation on Apple Silicon**). An
`exec format error` means: a binary for another CPU, and no emulator.

To test a single platform locally, `--load` puts it into the engine:

    docker buildx build --builder docker-lab-builder --platform linux/arm64 \
      --load -t docker-lab-app:1.2-arm64 -f Dockerfile ../app
    docker image ls docker-lab-app:1.2-arm64

---

## Step 5: Keep npm's downloads between builds

**Do**

Look at the `RUN` line of `Dockerfile`:

    RUN --mount=type=cache,target=/root/.npm \
        npm ci --omit=dev --prefer-offline --loglevel "$NPM_LOGLEVEL"

Empty the builder's cache, then build twice. Changing `NPM_LOGLEVEL`
changes the step, so `npm ci` runs again each time, and `http` and
`verbose` both list every download:

    docker buildx prune --builder docker-lab-builder -af

    docker buildx build --builder docker-lab-builder --platform linux/arm64 \
      --build-arg NPM_LOGLEVEL=http --progress plain -f Dockerfile ../app 2>&1 \
      | grep -c 'fetch GET 200'

    docker buildx build --builder docker-lab-builder --platform linux/arm64 \
      --build-arg NPM_LOGLEVEL=verbose --progress plain -f Dockerfile ../app 2>&1 \
      | grep -c 'fetch GET 200'

    docker buildx du --builder docker-lab-builder --filter type=exec.cachemount

**Expect**

- the first build: `136` downloads
- the second: `0`
- `du`: one cache mount of about 13 MB

**Why**

The layer cache (Session 3) is all or nothing: once `package.json` changes,
`npm ci` runs from scratch. A **cache mount** is a folder BuildKit keeps
between builds and mounts only while the step runs: npm finds its
downloads there, and the folder never ends up in the image. `--no-cache`
skips cache mounts too: try it, and the 136 downloads come back.

---

## End of Session 12: checkpoint

- [ ] `imagetools inspect` shows `linux/amd64` and `linux/arm64` under one digest
- [ ] the second build of Step 5 downloaded nothing

## Cleanup

This is the end of the series: remove everything it created.

    docker buildx rm docker-lab-builder
    docker image rm docker-lab-app:1.2-arm64 localhost:5001/docker-lab-app:1.2

From the earlier sessions, if they are still there:

    docker compose -f ../10-security-hardening/compose.yaml down -v
    rm -r ../10-security-hardening/secrets
    docker rm -f docker-lab-registry
    docker volume rm docker-lab-registry-data docker-lab-trivy-cache
    docker image ls --format '{{.Repository}}:{{.Tag}}' | grep docker-lab-app | xargs docker image rm

Check that nothing is left:

    docker ps -a --filter name=docker-lab
    docker volume ls --filter name=docker-lab

---

## Troubleshooting

| Symptom | Check |
|---|---|
| `RUN ... did not complete successfully: exit code: 255` | You built with the built-in builder, which has no emulator for the other platform: add `--builder docker-lab-builder` |
| `connection refused` to `localhost:5001` while pushing | The builder was created without `--driver-opt network=host`: remove it and create it again |
| `exec format error` | A binary for another CPU, and no emulator in the engine (Step 4) |
| Step 5's second build downloads again | Same `NPM_LOGLEVEL` as the first, or `--no-cache` |
| `docker image ls` does not show the pushed image | Expected: `--push` sends it to the registry only; `docker pull` it |

## Done when you can, without looking

- [ ] explain what an image index is, and how `docker pull` picks a variant
- [ ] create a builder that can build for several platforms
- [ ] build and push one tag for `amd64` and `arm64`
- [ ] tell a broken image from a missing emulator (`exec format error`)
- [ ] explain the difference between the layer cache and a cache mount

## Stretch ideas

- Turn off the attestations with `--provenance=false`, and compare
  `imagetools inspect`.
- Add `linux/riscv64` to `--platform`: the build fails with `no match for
  platform in manifest`, because `node:22-alpine` has no such variant.
  List the ones it has with `docker buildx imagetools inspect node:22-alpine`,
  and add one of those instead (`linux/arm/v7`).
- Build Session 4's distroless image for both platforms: the `deps` stage
  runs emulated, the final stage only copies files.
