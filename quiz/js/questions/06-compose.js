// Session 6: Docker Compose
window.Quiz.questionData.push({
  "id": "compose",
  "title": "Session 6: Docker Compose",
  "short": "Compose",
  "description": "Services, the project network and volume, .env, up / down / logs / exec.",
  "questions": [
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Docker Compose",
      "source": "06-compose/README.md",
      "prompt": "Match each Compose command or YAML key with its purpose:",
      "pairs": [
        {
          "left": "docker compose up -d",
          "right": "Create and start all services in the background"
        },
        {
          "left": "docker compose down",
          "right": "Stop and remove the containers and network of the project"
        },
        {
          "left": "depends_on",
          "right": "Control the order in which services are started"
        },
        {
          "left": "services:",
          "right": "Top-level section that defines each container"
        }
      ],
      "explanation": "`docker compose down` keeps named volumes unless you add `-v`, so the items survive a `down` and the next `up`.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Networking",
      "source": "06-compose/compose.yaml",
      "prompt": "In `compose.yaml` the app gets `MONGO_HOST: mongodb`. What is `mongodb`?",
      "options": [
        "The service name: Compose puts all services on the network `docker-lab_default`, where it resolves",
        "A host name you must add to /etc/hosts",
        "The container's image name",
        "A MongoDB database name"
      ],
      "correct": 0,
      "explanation": "Every Compose project gets its own network; each service is reachable there by its service name."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "assessmentArea": "repo-recall",
      "category": "Naming",
      "source": "06-compose/README.md",
      "prompt": "The file sets `name: docker-lab`. What is the app container called?",
      "options": [
        "docker-lab-app-1",
        "app",
        "docker-lab_app",
        "docker-lab-app"
      ],
      "correct": 0,
      "explanation": "Compose names containers `<project>-<service>-<index>`, networks `<project>_default` and volumes `<project>_<volume>`."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Compose Workflow",
      "source": "06-compose/README.md",
      "prompt": "Before starting the stack, write the command that renders the Compose configuration after variable interpolation so you can review the resolved settings.",
      "placeholder": "docker compose ...",
      "acceptedAnswers": [
        "docker compose config"
      ],
      "canonicalAnswer": "docker compose config",
      "explanation": "`docker compose config` parses the Compose files and displays the resolved configuration, including values substituted from `.env`.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Compose Configuration",
      "source": "06-compose/compose.yaml",
      "prompt": "When Compose interpolates `${APP_PORT}`, a value exported in your shell takes precedence over the same variable in the project's `.env` file.",
      "correct": true,
      "explanation": "Compose uses the shell environment for interpolation when a variable is set there; the project `.env` file supplies values for variables not provided by the shell.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Docker Compose",
      "source": "06-compose/README.md",
      "prompt": "What does `-v` do in `docker compose down -v`?",
      "options": [
        "It also removes the project's named volumes, including `docker-lab_mongo-data`: the data is lost",
        "It prints more output",
        "It makes the volumes read-only",
        "It backs up the volumes first"
      ],
      "correct": 0,
      "explanation": "Named volumes survive a plain `down`, so the items are still there after the next `up`. With `-v` they are deleted too.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Recreate",
      "source": "06-compose/README.md",
      "prompt": "After you change only the `mongo-express` service in `compose.yaml`, `docker compose up -d` recreates every container of the project.",
      "correct": false,
      "explanation": "Compose compares the desired configuration with each running container and recreates only the services whose configuration changed."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Docker Compose",
      "source": "06-compose/README.md",
      "prompt": "With a plain `depends_on: - mongodb`, Compose guarantees MongoDB is ready to accept connections before the app starts.",
      "correct": false,
      "explanation": "Plain `depends_on` only controls start order, not readiness: the app can start before MongoDB accepts connections. Session 7 adds a healthcheck and `condition: service_healthy`.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "assessmentArea": "repo-recall",
      "category": "Logs",
      "source": "06-compose/README.md",
      "prompt": "Write the command that shows the logs of the `app` service of the Compose project.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker compose logs app",
        "docker compose logs -f app",
        "docker compose logs --follow app"
      ],
      "canonicalAnswer": "docker compose logs app",
      "explanation": "Service names, not container names: Compose finds the containers itself."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Compose Workflow",
      "source": "06-compose/compose.yaml",
      "prompt": "You want a one-off `node --version` invocation in a new app container without replacing the running app service. Which command does that?",
      "options": [
        "`docker compose run --rm app --version`",
        "`docker compose restart app`",
        "`docker compose down app`",
        "`docker compose exec app --version`"
      ],
      "correct": 0,
      "explanation": "The app image uses `ENTRYPOINT [\"node\"]`, so `docker compose run --rm app --version` runs `node --version` in a one-off container. `--rm` removes it when the command exits.",
      "assessmentArea": "artifact-application"
    }
  ]
});
