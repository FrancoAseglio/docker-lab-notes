// Session 9: Resource limits
window.Quiz.questionData.push({
  "id": "resource-limits",
  "title": "Session 9: Resource limits",
  "short": "Resource Limits",
  "description": "Memory limits and the OOM killer, CPU and process limits, cgroups, limits in Compose.",
  "questions": [
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Memory",
      "source": "09-resource-limits/README.md",
      "prompt": "A container started with `-m 128m --memory-swap 128m` keeps allocating memory. What does `docker inspect` show afterwards?",
      "options": [
        "Exit code 137 and `OOMKilled=true`",
        "Exit code 1 and `OOMKilled=false`",
        "It keeps running, but slower",
        "Exit code 0: Node frees memory itself"
      ],
      "correct": 0,
      "explanation": "At the limit, the kernel's OOM killer sends SIGKILL (137). Without a limit, one container can take memory from everything else on the host."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "CPU",
      "source": "09-resource-limits/README.md",
      "prompt": "A container with `--cpus 0.5` running a busy loop is stopped when it uses more than half a CPU.",
      "correct": false,
      "explanation": "A CPU limit throttles, it does not kill: `docker stats` shows the loop at about 50%. Only memory limits end in the OOM killer."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "artifact-application",
      "category": "CPU",
      "source": "09-resource-limits/README.md",
      "prompt": "After `docker update --cpus 1.5`, the single-threaded busy loop shows about 100%, not 150%. Why?",
      "options": [
        "One thread can use at most one CPU, whatever the limit allows",
        "docker update only applies after a restart",
        "Docker Desktop caps every container at 100%",
        "The limit is rounded down"
      ],
      "correct": 0,
      "explanation": "The limit is a ceiling for the whole container; one thread never runs on two CPUs at once."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Processes",
      "source": "09-resource-limits/README.md",
      "prompt": "Write the `docker run` flag that limits a container to 20 processes.",
      "placeholder": "--pids-limit ...",
      "acceptedAnswers": [
        "--pids-limit 20",
        "--pids-limit=20"
      ],
      "canonicalAnswer": "--pids-limit 20",
      "explanation": "It stops a fork bomb (or a leaking worker pool) from exhausting the host's process table."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "fundamentals",
      "category": "cgroups",
      "source": "09-resource-limits/README.md",
      "prompt": "Inside a container started with `-m 256m --cpus 0.5`, what does `/sys/fs/cgroup/cpu.max` contain?",
      "options": [
        "`50000 100000`: 50 ms of CPU time per 100 ms period",
        "`0.5`",
        "`max 100000`",
        "`256m`"
      ],
      "correct": 0,
      "explanation": "Docker's flags are written into cgroup files; the kernel enforces them. Without limits the files say `max`."
    },
    {
      "type": "match",
      "difficulty": "Advanced",
      "assessmentArea": "artifact-application",
      "category": "Compose",
      "source": "09-resource-limits/compose.yaml",
      "prompt": "Match each Compose setting of the app with its effect:",
      "pairs": [
        {
          "left": "limits.memory: 256M",
          "right": "Above it, the OOM killer ends the container"
        },
        {
          "left": "limits.cpus: \"0.5\"",
          "right": "Throttled to half a CPU"
        },
        {
          "left": "limits.pids: 100",
          "right": "At most 100 processes"
        },
        {
          "left": "reservations.memory: 64M",
          "right": "Memory the scheduler keeps aside; not a cap"
        }
      ],
      "explanation": "They live under `deploy.resources`, which `docker compose` applies to plain containers too."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "repo-recall",
      "category": "Restarts",
      "source": "09-resource-limits/compose.yaml",
      "prompt": "The `memory-hog` service has `restart: on-failure:2` and runs out of memory every time. How does it end?",
      "options": [
        "Restarted twice, then left stopped: 3 OOM kills in total",
        "Restarted forever",
        "Never restarted: 137 is not a failure",
        "Restarted twice, then Docker raises its limit"
      ],
      "correct": 0,
      "explanation": "`on-failure:N` caps the retries, so a container that can never succeed does not loop forever."
    }
  ]
});
