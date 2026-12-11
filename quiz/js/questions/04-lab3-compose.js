window.Quiz.questionData.push({
  "id": "lab3-compose",
  "title": "Lab 3 \u00b7 Docker Compose",
  "short": "Compose",
  "description": "compose.yaml, .env, depends_on, down --volumes.",
  "questions": [
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Docker Compose",
      "source": "3-compose-lab/README.md",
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
      "explanation": "`docker compose down` keeps named volumes unless you add `--volumes`, which is why the lab\u2019s full clean-up command includes it (and warns about losing the MongoDB data).",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Docker Compose",
      "source": "3-compose-lab/docker-compose.yaml",
      "prompt": "The compose file contains `\"${APP_PORT_EXTERNAL}:${APP_PORT_INTERNAL}\"`. Where do those values come from?",
      "options": [
        "The `.env` file next to docker-compose.yaml",
        "They are built into Docker and always equal 3000",
        "The Dockerfile\u2019s EXPOSE instruction",
        "MongoDB\u2019s configuration"
      ],
      "correct": 0,
      "explanation": "Compose reads `.env` from the project directory and substitutes `${VARIABLE}` placeholders. That is why changing a port only requires editing `.env`.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Networking",
      "source": "3-compose-lab/docker-compose.yaml",
      "prompt": "In the `.env`, `MONGO_HOST=mongodb`. What does `mongodb` refer to?",
      "options": [
        "The service name in the compose file, resolved by DNS on the shared network",
        "A hostname registered on the public internet",
        "The image name `mongo:7`",
        "The name of the volume"
      ],
      "correct": 0,
      "explanation": "Services on the same Compose network reach each other by service name. (Lab 1 used the container name `docker-lab-mongo` for the same purpose.)",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Docker Compose",
      "source": "3-compose-lab/README.md",
      "prompt": "With a plain `depends_on: - mongodb`, Compose guarantees MongoDB is ready to accept connections before the app starts.",
      "correct": false,
      "explanation": "Plain `depends_on` only controls start order, not readiness. That is why the troubleshooting notes say the app may exit because it started before MongoDB was ready; `docker compose restart app` fixes it.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Docker Compose",
      "source": "3-compose-lab/README.md",
      "prompt": "Write the command that shows the logs of the `app` service of the Compose project.",
      "placeholder": "docker compose ...",
      "acceptedAnswers": [
        "docker compose logs app"
      ],
      "canonicalAnswer": "docker compose logs app",
      "explanation": "`docker compose logs <service>` prints one service\u2019s logs; without a name it prints all services together.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Docker Compose",
      "source": "3-compose-lab/README.md",
      "prompt": "What does the `--volumes` flag do in `docker compose down --volumes --rmi all --remove-orphans`?",
      "options": [
        "It removes the named volumes of the project, including `mongo-data` (your data is lost)",
        "It lists the volumes before stopping",
        "It makes the volumes read-only",
        "It backs up the volumes to Docker Hub"
      ],
      "correct": 0,
      "explanation": "Named volumes survive a normal `down`. With `--volumes` they are deleted too, hence the WARNING in the README.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Compose Configuration",
      "source": "3-compose-lab/docker-compose.yaml",
      "prompt": "In this Compose file, what happens to `${MONGO_HOST}` in the `environment` section?",
      "code": "environment:\n  MONGO_HOST: ${MONGO_HOST}\n  MONGO_PORT: ${MONGO_PORT_INTERNAL}",
      "options": [
        "Compose substitutes values from the project `.env` file, then passes the resolved values into the app container",
        "The container reads the `.env` file directly from the host at runtime",
        "Docker replaces the variables with the MongoDB image tag",
        "The variables are only used while building the app image and are not passed to the container"
      ],
      "correct": 0,
      "explanation": "Compose interpolates `${...}` using its environment and project `.env` file. The resolved key-value pairs are then set as environment variables in the app service.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "artifact",
      "difficulty": "Advanced",
      "category": "Compose Authoring",
      "source": "4-sec-lab/docker-compose.yaml",
      "prompt": "Write a complete Compose file for the secured Lab 4 app and MongoDB services only. Assume .env supplies the referenced values. Build the app from ./app, map APP_PORT_EXTERNAL to container port 3000, configure the app's MongoDB connection with the app credentials, run the app as node, enable MongoDB authentication, persist its data, mount the init script read-only, bind the database port to localhost, and make the app wait for MongoDB health.",
      "placeholder": "# Write your complete compose.yaml here",
      "checks": [
        {
          "label": "Builds the app using ./app as its context",
          "pattern": "^[\\s\\S]*^  app:\\s*$[\\s\\S]*?^    build:\\s*$[\\s\\S]*?^      context:\\s*\\.?/?app\\s*$"
        },
        {
          "label": "Maps the external app port to container port 3000",
          "pattern": "^[\\s\\S]*^  app:\\s*$[\\s\\S]*?^    ports:\\s*$[\\s\\S]*?^      -\\s*[\"']?\\$\\{APP_PORT_EXTERNAL\\}:3000[\"']?\\s*$"
        },
        {
          "label": "Configures the app to use MongoDB service DNS and credentials from .env",
          "pattern": "^[\\s\\S]*^  app:\\s*$[\\s\\S]*?^    environment:\\s*$[\\s\\S]*?(?=[\\s\\S]*^      MONGO_HOST:\\s*mongodb\\s*$)(?=[\\s\\S]*^      MONGO_PORT:\\s*27017\\s*$)(?=[\\s\\S]*^      MONGO_DB:\\s*\\$\\{MONGO_DB\\}\\s*$)(?=[\\s\\S]*^      MONGO_USERNAME:\\s*\\$\\{MONGO_APP_USERNAME\\}\\s*$)(?=[\\s\\S]*^      MONGO_PASSWORD:\\s*\\$\\{MONGO_APP_PASSWORD\\}\\s*$)"
        },
        {
          "label": "Runs the app container as the non-root node user",
          "pattern": "^[\\s\\S]*^  app:\\s*$[\\s\\S]*?^    user:\\s*[\"']?node[\"']?\\s*$"
        },
        {
          "label": "Uses MongoDB 7 and enables authentication",
          "pattern": "^[\\s\\S]*^  mongodb:\\s*$[\\s\\S]*?^    image:\\s*mongo:7\\s*$[\\s\\S]*?^    command:.*--auth.*$"
        },
        {
          "label": "Provides MongoDB root and app credentials through variable substitution",
          "pattern": "^[\\s\\S]*^  mongodb:\\s*$[\\s\\S]*?^    environment:\\s*$[\\s\\S]*?(?=[\\s\\S]*^      MONGO_INITDB_ROOT_USERNAME:\\s*\\$\\{MONGO_ROOT_USERNAME\\}\\s*$)(?=[\\s\\S]*^      MONGO_INITDB_ROOT_PASSWORD:\\s*\\$\\{MONGO_ROOT_PASSWORD\\}\\s*$)(?=[\\s\\S]*^      MONGO_APP_USERNAME:\\s*\\$\\{MONGO_APP_USERNAME\\}\\s*$)(?=[\\s\\S]*^      MONGO_APP_PASSWORD:\\s*\\$\\{MONGO_APP_PASSWORD\\}\\s*$)"
        },
        {
          "label": "Persists data and mounts the init script read-only",
          "pattern": "^(?=[\\s\\S]*^      - mongo-data:/data/db\\s*$)(?=[\\s\\S]*^      - \\.\\/app\\/config\\/mongo-init\\.js:\\/docker-entrypoint-initdb\\.d\\/01-create-app-user\\.js:ro\\s*$)(?=[\\s\\S]*^volumes:\\s*$)(?=[\\s\\S]*^  mongo-data:\\s*$)[\\s\\S]*$"
        },
        {
          "label": "Binds the MongoDB host port to loopback only",
          "pattern": "^[\\s\\S]*^  mongodb:\\s*$[\\s\\S]*?^    ports:\\s*$[\\s\\S]*?^      -\\s*[\"']?127\\.0\\.0\\.1:\\$\\{MONGO_PORT_EXTERNAL\\}:27017[\"']?\\s*$"
        },
        {
          "label": "Defines a MongoDB healthcheck and waits for it from the app service",
          "pattern": "^(?=[\\s\\S]*^  app:\\s*$[\\s\\S]*?^    depends_on:\\s*$[\\s\\S]*?^      mongodb:\\s*$[\\s\\S]*?^        condition:\\s*service_healthy\\s*$)(?=[\\s\\S]*^  mongodb:\\s*$[\\s\\S]*?^    healthcheck:\\s*$)[\\s\\S]*$"
        }
      ],
      "canonicalAnswer": "services:\n  app:\n    build:\n      context: ./app\n      dockerfile: Dockerfile\n    ports:\n      - \"${APP_PORT_EXTERNAL}:3000\"\n    environment:\n      MONGO_HOST: mongodb\n      MONGO_PORT: 27017\n      MONGO_DB: ${MONGO_DB}\n      MONGO_USERNAME: ${MONGO_APP_USERNAME}\n      MONGO_PASSWORD: ${MONGO_APP_PASSWORD}\n    depends_on:\n      mongodb:\n        condition: service_healthy\n    user: \"node\"\n\n  mongodb:\n    image: mongo:7\n    command: [\"mongod\", \"--bind_ip_all\", \"--auth\"]\n    environment:\n      MONGO_INITDB_ROOT_USERNAME: ${MONGO_ROOT_USERNAME}\n      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_ROOT_PASSWORD}\n      MONGO_INITDB_DATABASE: ${MONGO_DB}\n      MONGO_APP_USERNAME: ${MONGO_APP_USERNAME}\n      MONGO_APP_PASSWORD: ${MONGO_APP_PASSWORD}\n    ports:\n      - \"127.0.0.1:${MONGO_PORT_EXTERNAL}:27017\"\n    volumes:\n      - mongo-data:/data/db\n      - ./app/config/mongo-init.js:/docker-entrypoint-initdb.d/01-create-app-user.js:ro\n    healthcheck:\n      test: [\"CMD\", \"mongosh\", \"--quiet\", \"--eval\", \"db.adminCommand('ping').ok\"]\n      interval: 5s\n      timeout: 3s\n      retries: 10\n\nvolumes:\n  mongo-data:",
      "explanation": "The rubric checks the service build, database configuration, secret substitution, persistent storage, local-only port binding, and readiness dependency. It is pattern-based rather than a YAML/Compose parser; review the model solution if equivalent syntax is not recognized. Compose service-name DNS lets the app connect to `mongodb` without publishing the database on every host interface.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Compose Artifact Exercise",
      "source": "3-compose-lab/docker-compose.yaml",
      "prompt": "The app's Dockerfile is in `./app/Dockerfile`, relative to the Compose project directory. Which build configuration correctly uses that directory as the context?",
      "code": "services:\n  app:\n    build:\n      ___",
      "options": [
        "`context: ./app`",
        "`context: ./app/Dockerfile`",
        "`context: ../`",
        "`dockerfile: ./app`"
      ],
      "correct": 0,
      "explanation": "The build context is the `app` directory, which contains the Dockerfile and the files its `COPY` instructions need. The `dockerfile` property names a Dockerfile within that context; it is not itself the context.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Compose Workflow",
      "source": "3-compose-lab/README.md",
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
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Compose Workflow",
      "source": "3-compose-lab/docker-compose.yaml",
      "prompt": "You changed the app source code and want Compose to rebuild the app image and recreate only that service. Which command does that?",
      "options": [
        "`docker compose up -d --build app`",
        "`docker compose down --volumes`",
        "`docker compose logs app`",
        "`docker compose pull mongodb`"
      ],
      "correct": 0,
      "explanation": "`up --build app` rebuilds the app image if needed and applies it to the app service. It does not require tearing down the MongoDB volume.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Compose Workflow",
      "source": "3-compose-lab/docker-compose.yaml",
      "prompt": "The app is running and you want to restart just that service without restarting MongoDB. Which command should you use?",
      "options": [
        "`docker compose restart app`",
        "`docker compose down --volumes`",
        "`docker compose restart`",
        "`docker compose rm mongodb`"
      ],
      "correct": 0,
      "explanation": "Naming `app` limits the restart to that Compose service. The database and its volume are left alone.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Compose Workflow",
      "source": "3-compose-lab/docker-compose.yaml",
      "prompt": "Why can the explicit `container_name: docker-lab-app` cause problems when you try to run two lab stacks at once?",
      "options": [
        "Container names must be unique on the Docker host, so the second stack can conflict with the first",
        "It prevents the app from joining a Compose network",
        "It forces Docker to publish every container port",
        "It changes the app's image tag to `docker-lab-app`"
      ],
      "correct": 0,
      "explanation": "The labs reuse fixed container names. A second stack on the same Docker host cannot create another container with an already-used name.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Compose Configuration",
      "source": "3-compose-lab/docker-compose.yaml",
      "prompt": "When Compose interpolates `${APP_PORT_EXTERNAL}`, a value exported in the shell that launches Compose takes precedence over the same variable in the project `.env` file.",
      "correct": true,
      "explanation": "Compose uses the shell environment for interpolation when a variable is set there; the project `.env` file supplies values for variables not provided by the shell.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Compose Configuration",
      "source": "3-compose-lab/docker-compose.yaml",
      "prompt": "Match each service setting in the Compose artifact to what it configures:",
      "pairs": [
        {
          "left": "`build.context`",
          "right": "Files available to the image build"
        },
        {
          "left": "`ports`",
          "right": "Host-to-container port publishing"
        },
        {
          "left": "`environment`",
          "right": "Variables passed into the service container"
        },
        {
          "left": "`volumes`",
          "right": "Storage mounted into a service container"
        }
      ],
      "explanation": "These keys configure different parts of a service: build inputs, host networking, runtime environment, and mounted storage.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "category": "Compose Artifact Exercise",
      "source": "3-compose-lab/docker-compose.yaml",
      "prompt": "The app sometimes starts before MongoDB is ready. Which MongoDB health check can Compose use to detect readiness?",
      "code": "services:\n  mongodb:\n    image: mongo:7\n    healthcheck:\n      ___",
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
      "source": "3-compose-lab/docker-compose.yaml",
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
      "category": "Compose Workflow",
      "source": "3-compose-lab/docker-compose.yaml",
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
