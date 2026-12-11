# Session 9: Resource limits

**Work from this directory:** `cd 09-resource-limits`

**Goal:** keep one container from starving the others. Without limits, a
container may use all the memory and CPU of the host. You watch the kernel
**OOM-kill** a container that passes its memory limit, cap a busy loop to
half a CPU and change the cap live, stop a process explosion with a **pids
limit**, see where the limits live (cgroups), and put limits on the app in
Compose.

**Starting state:** Session 8's project running.
**Ending state:** the same project from this folder: the app limited to
256 MB, half a CPU and 100 processes. The `memory-hog` container stopped.

## Golden rule

**Every long-running container gets a memory limit.** A leak then kills
one container, which restarts, instead of the whole host.

## Prerequisites

    docker info --format 'cpus={{.NCPU}} mem={{.MemTotal}}'

---

## Starting checks

    docker compose ps --format '{{.Service}} {{.Status}}'   # app and mongodb (healthy)

### Bootstrap

    docker compose --profile tools up -d --remove-orphans

---

## Step 1: Out of memory

**Do**

    docker run --name docker-lab-hog -m 128m --memory-swap 128m node:22-alpine \
      node -e "const a=[]; setInterval(()=>{a.push(Buffer.alloc(16*1024*1024,1)); console.log(a.length*16 + ' MB')}, 200)"
    docker inspect docker-lab-hog --format 'exit={{.State.ExitCode}} oom={{.State.OOMKilled}}'
    docker rm docker-lab-hog

**Expect**

- `16 MB`, `32 MB`, ... up to about `112 MB`, then the command returns.
- `exit=137 oom=true`.

**Why**

`-m 128m` sets the container's memory limit; `--memory-swap` equal to it
means no swap on top. When the processes in the container go over, the
kernel's OOM killer sends SIGKILL: exit code 137 (128 + 9), and Docker
records `OOMKilled: true`. That flag is the difference between "killed for
memory" and "killed by someone" (Session 8's 137).

The app never got a chance to log an error: plan for it with a restart
policy and a limit with headroom above normal use.

---

## Step 2: CPU

**Do**

    docker run -d --name docker-lab-burn --cpus 0.5 node:22-alpine node -e 'for(;;){}'
    sleep 6
    docker stats --no-stream --format '{{.Name}} {{.CPUPerc}}' docker-lab-burn
    docker update --cpus 1.5 docker-lab-burn
    sleep 6
    docker stats --no-stream --format '{{.Name}} {{.CPUPerc}}' docker-lab-burn
    docker rm -f docker-lab-burn

**Expect**

- About `50%`.
- After the update: about `100%`, **not** 150%.

**Why**

`--cpus 0.5` lets the container use half a CPU's worth of time; the kernel
pauses it when it has used its share of each 100 ms period. Unlike memory,
going over the CPU limit only makes the container slower: nothing is
killed. `docker update` changes limits of a running container.

The loop is a single thread, so it can never use more than one CPU (100 %)
however high the limit. A limit is a ceiling, not a target.

---

## Step 3: Processes

**Do**

    docker run --rm --pids-limit 20 alpine:3.25 sh -c 'for i in $(seq 50); do sleep 5 & done; wait'
    docker run --rm alpine:3.25 sh -c 'cat /sys/fs/cgroup/memory.max /sys/fs/cgroup/cpu.max'
    docker run --rm -m 256m --cpus 0.5 alpine:3.25 sh -c 'cat /sys/fs/cgroup/memory.max /sys/fs/cgroup/cpu.max'

**Expect**

- `sh: can't fork: Resource temporarily unavailable`, after about 18
  `sleep`s started.
- `max` and `max 100000`: no limits.
- `268435456` (256 MB in bytes) and `50000 100000` (50 ms of every 100 ms).

**Why**

A pids limit stops a fork bomb, or a thread leak, inside one container.
All three limits are **cgroup** settings: Docker writes them into the
container's control group, and the kernel enforces them. The container can
read its own limits there, which is how runtimes such as Node.js and the
JVM size their heaps.

---

## Step 4: Limits in Compose

Read the `deploy.resources` block of the app, and the `memory-hog` service,
in this folder's `compose.yaml`.

**Do**

    docker compose --profile tools up -d --remove-orphans
    docker inspect docker-lab-app-1 \
      --format 'mem={{.HostConfig.Memory}} cpus={{.HostConfig.NanoCpus}} pids={{.HostConfig.PidsLimit}} reserve={{.HostConfig.MemoryReservation}}'
    docker stats --no-stream --format '{{.Name}} {{.MemUsage}} {{.MemPerc}}' docker-lab-app-1
    docker compose --profile experiments up -d memory-hog

Wait about 10 seconds, then:

    docker inspect docker-lab-memory-hog-1 \
      --format 'status={{.State.Status}} exit={{.State.ExitCode}} oom={{.State.OOMKilled}} restarts={{.RestartCount}}'
    docker events --since 2m --until 0s --filter container=docker-lab-memory-hog-1 --format '{{.Action}}' | sort | uniq -c

**Expect**

- `mem=268435456 cpus=500000000 pids=100 reserve=67108864`.
- The app at about `34MiB / 256MiB`, around 13 %.
- `status=exited exit=137 oom=true restarts=2`.
- Several `start`, `oom` and `die` events: the policy `on-failure:2`
  restarted it twice, then gave up.

**Why**

`deploy.resources.limits` is the Compose way to set `-m`, `--cpus` and
`--pids-limit`; `reservations` is a soft guarantee (used when memory is
short, and by schedulers). The app needs about 35 MB, so 256 MB leaves room
for spikes while stopping a leak long before it hurts MongoDB.

`on-failure:2` shows the danger of restart loops: without a limit on
retries, a container that always crashes restarts forever.

---

## End of Session 9: checkpoint

- [ ] `docker stats --no-stream docker-lab-app-1` shows a 256 MiB limit
- [ ] you can tell an OOM kill from a `docker kill`

## Cleanup

    docker compose --profile experiments rm -sf memory-hog
    docker rm -f docker-lab-hog docker-lab-burn 2>/dev/null

Keep the project running for Session 10.

---

## Troubleshooting

| Symptom | Check |
|---|---|
| The hog is not killed | `--memory-swap` missing: it may use swap instead. Or the limit is higher than the VM's memory |
| `docker stats` shows a limit of the whole VM | No memory limit set on that container |
| `oom=false` but exit 137 | Killed by someone (`docker kill`, a stop timeout), not by the kernel |
| `can't fork` in a normal container | Its pids limit is too low for its threads: raise `pids` |
| Your kernel does not support... warnings | Some limits (swap, block I/O) are not available on every host |

## Done when you can, without looking

- [ ] set memory, CPU and pids limits with `docker run` and in Compose
- [ ] recognize an OOM kill in `docker inspect` and in `docker events`
- [ ] explain why going over a CPU limit slows a container but going over a memory limit kills it
- [ ] change a running container's limits
- [ ] say where the kernel keeps a container's limits
- [ ] explain why a restart policy should have a limit

## Stretch ideas

- Run the app with `-m 32m`: does it start? What does the healthcheck say?
- `docker run --memory-reservation 64m`: what is the difference from `-m`?
- Start four copies of the CPU loop without limits on a 2-CPU Docker
  Desktop and watch the app's response time.
