// Session 7: Healthchecks, restarts, profiles
window.Quiz.questionData.push({
  "id": "healthchecks",
  "title": "Session 7: Healthchecks, restarts, profiles",
  "short": "Healthchecks",
  "description": "Healthchecks, depends_on with service_healthy, restart policies, override files, profiles.",
  "questions": [
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "category": "Compose Artifact Exercise",
      "source": "07-compose-healthchecks/compose.yaml",
      "prompt": "The app sometimes starts before MongoDB is ready. Which MongoDB health check can Compose use to detect readiness?",
      "code": "services:\n  mongodb:\n    image: mongo:8.0\n    healthcheck:\n      ___",
      "options": [
        "`test: [\"CMD\", \"mongosh\", \"--quiet\", \"--eval\", \"db.adminCommand('ping').ok\"]`",
        "`test: [\"CMD\", \"docker\", \"ps\"]`",
        "`test: [\"CMD\", \"curl\", \"http://localhost:3000\"]`",
        "`ports: [\"27017:27017\"]`"
      ],
      "correct": 0,
      "explanation": "The MongoDB image includes `mongosh`, which can run a ping command inside the database container. A health check reports readiness; pair it with a `depends_on` health condition if the app should wait for it.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "category": "Compose Artifact Exercise",
      "source": "07-compose-healthchecks/compose.yaml",
      "prompt": "Given a MongoDB health check, which `depends_on` condition tells Compose to wait until the database reports healthy?",
      "code": "services:\n  app:\n    depends_on:\n      mongodb:\n        ___",
      "options": [
        "`condition: service_healthy`",
        "`condition: service_started`",
        "`restart: always`",
        "`condition: container_name`"
      ],
      "correct": 0,
      "explanation": "`service_healthy` waits for the dependency's health check to pass. `service_started` only waits for the container to start, not for MongoDB to accept connections.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "07-compose-healthchecks/README.md",
      "prompt": "What does a Dockerfile `HEALTHCHECK` do?",
      "options": [
        "Runs a check whose result contributes to the container's health status",
        "Automatically restarts the container whenever the check fails",
        "Publishes the container's port on the host",
        "Checks for vulnerabilities in the image during build"
      ],
      "correct": 0,
      "explanation": "A health check reports whether the container is healthy or unhealthy. It does not by itself restart an unhealthy container or publish a port.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Healthchecks",
      "source": "app/routes/healthRoutes.js",
      "prompt": "You stop MongoDB. What does the app's `/healthz` return, and what does Compose show soon after?",
      "options": [
        "503 `database unavailable`; the app becomes `(unhealthy)` after 3 failed checks",
        "200, because the app process is still running",
        "Nothing: the app exits immediately",
        "503, and Compose restarts the app at once"
      ],
      "correct": 0,
      "explanation": "The endpoint checks the database connection, so the health status reflects whether the app can do its job. Unhealthy alone does not restart a container."
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Restart policies",
      "source": "07-compose-healthchecks/README.md",
      "prompt": "Match each restart policy with when Docker restarts the container:",
      "pairs": [
        {
          "left": "no",
          "right": "Never"
        },
        {
          "left": "on-failure",
          "right": "Only after a non-zero exit code"
        },
        {
          "left": "unless-stopped",
          "right": "Always, except after you stopped it yourself"
        },
        {
          "left": "always",
          "right": "Always, even after a manual stop once the daemon restarts"
        }
      ],
      "explanation": "Session 7 uses `unless-stopped`: the app comes back after a crash, but `docker compose stop` is respected."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "repo-recall",
      "category": "Override files",
      "source": "07-compose-healthchecks/README.md",
      "prompt": "Which files does `docker compose up -d` read in Session 7's folder?",
      "options": [
        "`compose.yaml` and, automatically, `compose.override.yaml`",
        "Only `compose.yaml`",
        "All three, including `compose.prod.yaml`",
        "`compose.prod.yaml` only, because it is the most specific"
      ],
      "correct": 0,
      "explanation": "The override file is loaded automatically: handy for dev settings like the bind mount of `public/`. With `-f compose.yaml -f compose.prod.yaml` it is skipped."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "artifact-application",
      "category": "Override files",
      "source": "07-compose-healthchecks/compose.prod.yaml",
      "prompt": "Why does `compose.prod.yaml` use `ports: !override`?",
      "options": [
        "Lists are merged by default: without it, the base file's port would be published as well",
        "It makes the port optional",
        "It is required for every key in an override file",
        "It publishes the port only in production"
      ],
      "correct": 0,
      "explanation": "Compose merges sequences such as `ports` by appending. `!override` replaces the list instead, so only `127.0.0.1:3000` is published."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "assessmentArea": "repo-recall",
      "category": "Profiles",
      "source": "07-compose-healthchecks/README.md",
      "prompt": "Write the command that starts the project WITH Mongo Express, which is in the `tools` profile.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker compose --profile tools up -d",
        "COMPOSE_PROFILES=tools docker compose up -d",
        "docker compose --profile tools up -d --remove-orphans",
        "docker compose --profile=tools up -d"
      ],
      "canonicalAnswer": "docker compose --profile tools up -d",
      "explanation": "A service with `profiles:` starts only when one of its profiles is active."
    },
    {
      "type": "tf",
      "difficulty": "Advanced",
      "assessmentArea": "fundamentals",
      "category": "Restart policies",
      "source": "07-compose-healthchecks/README.md",
      "prompt": "`docker kill` on a container with `restart: unless-stopped` makes Docker restart it.",
      "correct": false,
      "explanation": "Docker treats `kill` like a manual stop, so the policy does not apply. Session 7 shows a real crash instead: the app exits with code 1 when MongoDB is unreachable for 30 seconds, and Docker restarts it."
    }
  ]
});
