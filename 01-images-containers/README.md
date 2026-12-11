# Session 1: Images and containers

**Work from this directory:** `cd 01-images-containers`

**Goal:** learn the two objects everything else in Docker is built on. An
**image** is a read-only template, identified by a tag and a digest; a
**container** is a running (or stopped) instance of an image, with its own
writable layer on top. You pull an image, run it, publish a port, read its
logs, change files inside it, stop it, start it, remove it, and see exactly
when your changes survive and when they are gone.

**Starting state:** Docker running, nothing from this repo.
**Ending state:** nothing running; the `nginx` and `alpine` images stay in
the local cache.

## Golden rule

**A container is disposable; the image is the product.** Anything you
change inside a running container is lost when the container is removed.
If a change matters, it goes into the image (Session 3) or into a volume
(Session 2).

## Prerequisites

    docker version --format '{{.Server.Version}}'    # any recent version
    curl --version | head -1

Port **8088** must be free (the lab avoids 8080, which the Ansible lab uses).

---

## Starting checks

    docker ps -a --filter name=docker-lab --format '{{.Names}}'   # nothing

### Bootstrap

Nothing to prepare: every step starts from the images on Docker Hub.

---

## Step 1: Pull an image

**Do**

    docker pull nginx:1.30-alpine
    docker image ls nginx
    docker image inspect nginx:1.30-alpine --format '{{index .RepoDigests 0}}'

**Expect**

- `docker pull` downloads a few layers, then `Status: Downloaded newer image
  for nginx:1.30-alpine` (or `Image is up to date` the second time).
- One line: `nginx  1.30-alpine  <IMAGE ID>  ...  ~100MB` (the disk usage
  of the unpacked layers).
- A digest: `nginx@sha256:...`.

**Why**

`nginx:1.30-alpine` is **repository : tag**. A tag is a label that the
publisher can move to a newer build at any time; the **digest**
(`sha256:...`) is computed from the content and never changes. "Pin a
version" in these labs means a specific tag; pinning a digest
(`nginx@sha256:...`) is the stricter form that Session 11 comes back to.

An image is made of **layers**: read-only file system diffs stacked on top
of each other. Images that share layers (two images from the same base)
store them only once.

---

## Step 2: Run a container and publish a port

**Do**

    docker run -d --name docker-lab-web -p 8088:80 nginx:1.30-alpine
    docker ps --filter name=docker-lab-web
    curl -sI localhost:8088 | head -1
    docker logs docker-lab-web | tail -2

**Expect**

- `docker run -d` prints the full container ID and returns at once.
- `docker ps` shows it `Up`, with `0.0.0.0:8088->80/tcp`.
- `HTTP/1.1 200 OK`.
- The last log lines: nginx's `start worker process` notices and the
  access log line of your `HEAD /` request.

**Why**

| Flag | Meaning |
|---|---|
| `-d` | Detached: run in the background, give the terminal back |
| `--name` | A fixed name instead of a random one (`trusting_chatelet`...) |
| `-p 8088:80` | **Host port : container port**. Your Mac's 8088 is forwarded to port 80 inside |

`docker logs` shows what the main process writes to its standard output
and standard error. That is why images log to the console instead of to
files: Docker collects it for you.

---

## Step 3: Change files inside the container

**Do**

    docker exec docker-lab-web sh -c 'echo "hello from inside the container" > /usr/share/nginx/html/index.html'
    curl -s localhost:8088
    docker diff docker-lab-web

**Expect**

- `hello from inside the container`.
- `docker diff` lists the changes against the image: `C` for changed, `A`
  for added. Among them `C /usr/share/nginx/html/index.html`, plus files
  nginx created at start (`A /run/nginx.pid`, cache folders).

**Why**

`docker exec` runs a second process inside a running container: the way
to look around (`docker exec -it docker-lab-web sh` gives you a shell). The
change went into the container's **writable layer**: the image is not
touched.

---

## Step 4: Stop, start, remove

**Do**

    docker stop docker-lab-web
    docker ps -a --filter name=docker-lab-web --format '{{.Names}} {{.Status}}'
    docker start docker-lab-web
    curl -s localhost:8088
    docker rm -f docker-lab-web
    docker run -d --name docker-lab-web -p 8088:80 nginx:1.30-alpine
    curl -s localhost:8088 | grep -o '<title>.*</title>'
    docker rm -f docker-lab-web

**Expect**

- After `stop`: `docker-lab-web Exited (0) ...`. `docker ps` without `-a`
  would not show it, but it still exists.
- After `start`: still `hello from inside the container`.
- After `rm` and a new `run`: `<title>Welcome to nginx!</title>`. Your
  change is gone.

**Why**

Stopping a container keeps its writable layer; **removing** it deletes it.
A new container from the same image starts from the image's files again.
That is the golden rule in action, and why the next sessions put data in
volumes and changes in the Dockerfile.

---

## Step 5: Short-lived containers

**Do**

    docker pull alpine:3.25
    docker run --rm alpine:3.25 ps
    docker run --rm alpine:3.25 sh -c 'grep PRETTY /etc/os-release; whoami; hostname'
    docker ps -a --filter ancestor=alpine:3.25 --format '{{.Names}}' | wc -l

Then try an interactive one (type `exit` to leave):

    docker run --rm -it alpine:3.25 sh

**Expect**

- `ps` shows a single process, `ps` itself, as **PID 1**.
- `PRETTY_NAME="Alpine Linux v3.25"`, `root`, and a random hostname (the
  container's short ID).
- `0`: `--rm` removed each container when its process ended.

**Why**

A container lives exactly as long as its main process (PID 1). When `ps`
ends, the container stops. `--rm` cleans up automatically, which is what
you want for one-off commands. `-it` gives you an interactive terminal.
The container has its own process list, hostname and file system, but
shares the kernel of the host (on a Mac, of Docker Desktop's Linux VM).

---

## End of Session 1: checkpoint

- [ ] `docker ps -a --filter name=docker-lab` shows nothing
- [ ] `docker image ls` lists `nginx:1.30-alpine` and `alpine:3.25`

## Cleanup

    docker rm -f docker-lab-web 2>/dev/null
    docker image rm nginx:1.30-alpine alpine:3.25    # optional: later sessions pull them again

---

## Troubleshooting

| Symptom | Check |
|---|---|
| `Bind for 0.0.0.0:8088 failed: port is already allocated` | Something else uses 8088: `docker ps --filter publish=8088`, or pick another host port (`-p 8089:80`) |
| `Conflict. The container name "/docker-lab-web" is already in use` | A stopped container keeps its name: `docker rm -f docker-lab-web` |
| `curl: (7) Failed to connect` | The container is not running (`docker ps -a`), or the port is not published (`-p`) |
| `Cannot connect to the Docker daemon` | Docker Desktop is not running |
| `docker exec ... is not running` | `exec` needs a running container: `docker start` it first |

## Done when you can, without looking

- [ ] explain the difference between an image and a container
- [ ] explain tag vs. digest, and which one can change
- [ ] run a container in the background with a published port and a name
- [ ] read its logs and run a command inside it
- [ ] say what survives `docker stop` and what does not survive `docker rm`
- [ ] run a one-off command in a container that removes itself

## Stretch ideas

- `docker image history nginx:1.30-alpine`: one line per layer, with the
  instruction that created it. Session 3 builds layers of your own.
- `docker run -d --name docker-lab-web -p 8088:80 -v "$PWD":/usr/share/nginx/html:ro nginx:1.30-alpine`
  with an `index.html` in this folder: serve a file from your Mac.
- `docker stats --no-stream`: CPU and memory of each running container.
