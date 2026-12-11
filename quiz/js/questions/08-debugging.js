// Session 8: Debugging containers
window.Quiz.questionData.push({
  "id": "debugging",
  "title": "Session 8: Debugging containers",
  "short": "Debugging",
  "description": "Exit codes, logs, PID 1 and signals, sharing namespaces, stats, events, system df.",
  "questions": [
    {
      "type": "match",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Exit codes",
      "source": "08-debugging/README.md",
      "prompt": "Match each exit code with its usual meaning:",
      "pairs": [
        {
          "left": "0",
          "right": "The process finished normally"
        },
        {
          "left": "1",
          "right": "The application reported an error"
        },
        {
          "left": "127",
          "right": "The command was not found"
        },
        {
          "left": "137",
          "right": "Killed with SIGKILL (128 + 9), often by the OOM killer or a stop timeout"
        },
        {
          "left": "143",
          "right": "Ended by SIGTERM (128 + 15)"
        }
      ],
      "explanation": "Codes above 128 mean \"killed by signal (code minus 128)\". `docker inspect --format '{{.State.ExitCode}}'` shows it."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "artifact-application",
      "category": "PID 1",
      "source": "08-debugging/README.md",
      "prompt": "`docker stop -t 10` on the app started without `--init` takes 10 seconds and ends with exit code 137. Why?",
      "options": [
        "Node as PID 1 has no default SIGTERM handler, so it ignores the signal until Docker sends SIGKILL",
        "The app is busy writing to MongoDB",
        "The stop timeout is always 10 seconds",
        "Docker sends SIGKILL first"
      ],
      "correct": 0,
      "explanation": "The kernel gives PID 1 no default signal actions. `--init` (or `init: true` in Compose) puts a tiny init in front: it forwards SIGTERM, and the app stops at once with 143."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "assessmentArea": "repo-recall",
      "category": "PID 1",
      "source": "08-debugging/compose.yaml",
      "prompt": "Write the Compose service key (key: value) that runs a small init process as PID 1 in front of the app.",
      "placeholder": "init: ...",
      "acceptedAnswers": [
        "init: true"
      ],
      "canonicalAnswer": "init: true",
      "explanation": "The same as `docker run --init`: it forwards signals and reaps zombie processes."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "artifact-application",
      "category": "Namespaces",
      "source": "08-debugging/README.md",
      "prompt": "The distroless app has no shell. How does Session 8 call its `/healthz` from inside its own network?",
      "options": [
        "`docker run --rm --network container:docker-lab-app-1 alpine:3.25 wget -qO- localhost:3000/healthz`",
        "`docker exec docker-lab-app-1 wget localhost:3000/healthz`",
        "`docker attach docker-lab-app-1`",
        "`docker cp` wget into the container"
      ],
      "correct": 0,
      "explanation": "A second container can join the first one's network (or PID) namespace and bring its own tools: `localhost` is then the app's localhost."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "assessmentArea": "repo-recall",
      "category": "Logs",
      "source": "08-debugging/README.md",
      "prompt": "Write the command that shows the last 3 log lines of the `app` service, with timestamps.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker compose logs app --tail 3 --timestamps",
        "docker compose logs --tail 3 --timestamps app",
        "docker compose logs -t --tail 3 app",
        "docker compose logs app -t --tail 3",
        "docker compose logs --tail=3 -t app",
        "docker compose logs app --tail=3 -t"
      ],
      "canonicalAnswer": "docker compose logs app --tail 3 --timestamps",
      "explanation": "`--tail`, `--since` and `-f` keep logs readable on a busy container."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Inspection",
      "source": "08-debugging/README.md",
      "prompt": "Which command shows how much disk space images, containers, volumes and the build cache use?",
      "options": [
        "docker system df",
        "docker stats",
        "docker image ls --size",
        "docker info"
      ],
      "correct": 0,
      "explanation": "`docker stats` shows live CPU and memory per container; `system df` the disk usage per kind of object."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "assessmentArea": "repo-recall",
      "category": "Files",
      "source": "08-debugging/README.md",
      "prompt": "Write the Compose command that copies `/usr/src/app/package.json` from the `app` service to `/tmp/package.json` on your machine.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker compose cp app:/usr/src/app/package.json /tmp/package.json"
      ],
      "canonicalAnswer": "docker compose cp app:/usr/src/app/package.json /tmp/package.json",
      "explanation": "`cp` works even on images without a shell, since it does not run anything in the container."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Exit codes",
      "source": "08-debugging/README.md",
      "prompt": "A container whose command does not exist in the image exits with code 127.",
      "correct": true,
      "explanation": "`docker run alpine:3.25 nosuchcommand` gives 127, and `.State.Error` says `executable file not found in $PATH`."
    }
  ]
});
