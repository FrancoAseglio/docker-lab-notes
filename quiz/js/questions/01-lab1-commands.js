window.Quiz.questionData.push({
  "id": "lab1-commands",
  "title": "Lab 1 \u00b7 Docker commands",
  "short": "Docker commands",
  "description": "Networks, volumes, docker run flags, build, exec.",
  "questions": [
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "CLI Basics",
      "source": "1-commands-lab/README.md",
      "prompt": "`docker-lab-app` is missing from `docker ps`. Write the command that lists ALL containers, including stopped/exited ones, so you can see its status.",
      "placeholder": "docker ...",
      "hint": "Use the list command with the \"all\" flag (-a or --all).",
      "acceptedAnswers": [
        "docker ps -a",
        "docker ps --all",
        "docker container ls -a",
        "docker container ls --all",
        "docker container list -a",
        "docker container list --all"
      ],
      "canonicalAnswer": "docker ps -a",
      "explanation": "`docker ps` only shows running containers. Adding `-a` also shows `Exited` ones. In the lab the app often exits because it started before MongoDB was ready; `docker logs docker-lab-app` tells you why.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "CLI Basics",
      "source": "1-commands-lab/cmd.md",
      "prompt": "Match each flag from the lab\u2019s `docker run` commands with what it does:",
      "pairs": [
        {
          "left": "-d",
          "right": "Run the container in the background (detached)"
        },
        {
          "left": "--network docker-lab-network",
          "right": "Attach the container to a user-defined network"
        },
        {
          "left": "-v mongo-data:/data/db",
          "right": "Mount a named volume at a path inside the container"
        },
        {
          "left": "-e MONGO_DB=testdb",
          "right": "Set an environment variable inside the container"
        },
        {
          "left": "--restart always",
          "right": "Restart the container automatically when it stops"
        }
      ],
      "explanation": "Together these start MongoDB detached, on the shared network, with data stored in a volume. `--restart always` is only used for Mongo Express in this lab.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Networking",
      "source": "1-commands-lab/README.md",
      "prompt": "Port 3000 is already taken on your machine, so you start the app with the command below. Which address do you open in the browser?",
      "code": "docker run -d --name docker-lab-app \\\n  --network docker-lab-network \\\n  -p 3001:3000 docker-lab-app",
      "options": [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:3001:3000",
        "Only reachable through the container\u2019s internal IP"
      ],
      "correct": 1,
      "explanation": "`-p` is `HOST_PORT:CONTAINER_PORT`. Changing the left side (as the lab\u2019s troubleshooting section suggests) moves the app to a free host port while it still listens on 3000 inside the container.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "CLI Basics",
      "source": "4-sec-lab/README.md",
      "prompt": "The Node image is Alpine-based and has no bash. Write the command to open an interactive `sh` shell inside the running container `docker-lab-app`.",
      "placeholder": "docker exec ...",
      "hint": "docker exec with interactive + TTY flags (-it), the container name, then the shell.",
      "acceptedAnswers": [
        "docker exec -it docker-lab-app sh",
        "docker exec -it docker-lab-app /bin/sh",
        "docker exec -ti docker-lab-app sh",
        "docker exec -ti docker-lab-app /bin/sh",
        "docker container exec -it docker-lab-app sh",
        "docker container exec -it docker-lab-app /bin/sh"
      ],
      "canonicalAnswer": "docker exec -it docker-lab-app sh",
      "explanation": "`docker exec` starts a new process inside a running container. The `node:22-alpine` image ships `sh` (BusyBox) but not `bash`, so `/bin/bash` would fail here.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "1-commands-lab/cmd.md",
      "prompt": "Write the command from Lab 1 that builds an image tagged `docker-lab-app` from the Dockerfile in the `./app` folder.",
      "placeholder": "docker build ...",
      "hint": "docker build with -t for the tag; the last argument is the build context.",
      "acceptedAnswers": [
        "docker build -t docker-lab-app ./app",
        "docker build --tag docker-lab-app ./app",
        "docker build ./app -t docker-lab-app",
        "docker build ./app --tag docker-lab-app",
        "docker build -t docker-lab-app app",
        "docker image build -t docker-lab-app ./app"
      ],
      "canonicalAnswer": "docker build -t docker-lab-app ./app",
      "explanation": "`-t` names the image. The final `./app` is the build context sent to the daemon; Docker looks for `Dockerfile` in it by default.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Storage & Volumes",
      "source": "1-commands-lab/cmd.md",
      "prompt": "Write the command that explicitly creates the named volume `mongo-data`.",
      "placeholder": "docker volume ...",
      "hint": "Use the `docker volume` subcommand followed by `create`.",
      "acceptedAnswers": [
        "docker volume create mongo-data"
      ],
      "canonicalAnswer": "docker volume create mongo-data",
      "explanation": "The volume is later mounted with `-v mongo-data:/data/db`. Because it lives outside the container, `docker restart docker-lab-mongo` keeps your items.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Storage & Volumes",
      "source": "1-commands-lab/cmd.md",
      "prompt": "What is the key difference between a named volume (`-v mongo-data:/data/db`) and a bind mount (`-v $(pwd)/config:/config`)?",
      "options": [
        "Named volumes are read-only; bind mounts are always read-write",
        "Named volumes are managed by Docker; bind mounts map a specific path on the host",
        "Bind mounts survive a host reboot; named volumes live in RAM",
        "Named volumes only work on Linux hosts"
      ],
      "correct": 1,
      "explanation": "Docker owns the storage of a named volume (ideal for database data). A bind mount links an exact host path, handy for sharing config files or source code with a container.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Networking",
      "source": "1-commands-lab/cmd.md",
      "prompt": "The app connects to MongoDB with `MONGO_HOST=docker-lab-mongo`. Why does that name work?",
      "code": "docker network create docker-lab-network\n# ...\n-e MONGO_HOST=docker-lab-mongo",
      "options": [
        "Docker edits /etc/hosts on your machine automatically",
        "On a user-defined network, Docker\u2019s built-in DNS resolves container names to their IPs",
        "Container names are global across all Docker hosts",
        "Mongo Express publishes the name to the internet"
      ],
      "correct": 1,
      "explanation": "Containers on the same user-defined bridge network can reach each other by container name. The default `bridge` network does not offer this name resolution, which is why the lab creates its own network.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Networking",
      "source": "1-commands-lab/cmd.md",
      "prompt": "The app container connects to MongoDB at `docker-lab-mongo`, while your browser opens `http://localhost:3000`. Why are the addresses different?",
      "options": [
        "`docker-lab-mongo` is the container name resolved on the Docker network; `localhost:3000` is the host port published for your browser",
        "MongoDB is running on a separate computer, but the app is running on your computer",
        "`localhost` is a special alias for Mongo Express inside every container",
        "The app uses a private address only because MongoDB has no port"
      ],
      "correct": 0,
      "explanation": "Containers on the shared user-defined network use Docker DNS and the MongoDB container name. Your browser is outside that network, so it reaches the app through the host-side port published by `-p 3000:3000`.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Troubleshooting",
      "source": "1-commands-lab/README.md",
      "prompt": "`docker-lab-app` has exited. Write the command that shows its output so you can diagnose why it stopped.",
      "placeholder": "docker logs ...",
      "acceptedAnswers": [
        "docker logs docker-lab-app",
        "docker container logs docker-lab-app"
      ],
      "canonicalAnswer": "docker logs docker-lab-app",
      "explanation": "`docker logs` shows the output written by a container's process. The lab notes that the app can exit if it starts before MongoDB is ready.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Storage & Volumes",
      "source": "1-commands-lab/cmd.md",
      "prompt": "Which command shows the detailed configuration of `docker-lab-mongo`, including its volume mounts?",
      "placeholder": "docker inspect ...",
      "acceptedAnswers": [
        "docker inspect docker-lab-mongo",
        "docker container inspect docker-lab-mongo"
      ],
      "canonicalAnswer": "docker inspect docker-lab-mongo",
      "explanation": "`docker inspect` reports low-level container configuration, including the source and destination paths of mounts.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Storage & Volumes",
      "source": "1-commands-lab/cmd.md",
      "prompt": "If you remove the `docker-lab-mongo` container but keep the `mongo-data` named volume, the database files can still be used by a replacement container.",
      "correct": true,
      "explanation": "A named volume is managed separately from a container. Removing the container does not delete `mongo-data`; the data is deleted only if you explicitly remove the volume.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Networking",
      "source": "1-commands-lab/cmd.md",
      "prompt": "Which command displays the containers attached to `docker-lab-network` and details about that network?",
      "options": [
        "`docker network inspect docker-lab-network`",
        "`docker volume inspect docker-lab-network`",
        "`docker logs docker-lab-network`",
        "`docker port docker-lab-network`"
      ],
      "correct": 0,
      "explanation": "`docker network inspect` displays network configuration and connected containers, which helps verify that services share the expected network.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Cleanup",
      "source": "1-commands-lab/cmd.md",
      "prompt": "Match each cleanup command with the resource it removes:",
      "pairs": [
        {
          "left": "`docker rm docker-lab-app`",
          "right": "The stopped app container"
        },
        {
          "left": "`docker volume rm mongo-data`",
          "right": "The database's persistent named volume"
        },
        {
          "left": "`docker network rm docker-lab-network`",
          "right": "The user-defined network after containers are detached"
        }
      ],
      "explanation": "Containers, volumes, and networks are separate Docker resources. Remove or detach containers before removing a network, and remove a volume only when you intend to delete its stored data.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Networking",
      "source": "1-commands-lab/cmd.md",
      "prompt": "Write the command that creates the shared user-defined network used by the Lab 1 containers.",
      "placeholder": "docker network ...",
      "acceptedAnswers": [
        "docker network create docker-lab-network"
      ],
      "canonicalAnswer": "docker network create docker-lab-network",
      "explanation": "The lab creates `docker-lab-network` before starting the containers so they can communicate by container name.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Verification",
      "source": "1-commands-lab/README.md",
      "prompt": "Write the command that lists currently running containers, without including stopped containers.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker ps",
        "docker container ls",
        "docker container list"
      ],
      "canonicalAnswer": "docker ps",
      "explanation": "`docker ps` lists running containers by default. Add `-a` when you also need to see stopped or exited containers.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Verification",
      "source": "1-commands-lab/README.md",
      "prompt": "Write the `curl` command that requests the app's `/items` endpoint on its default host port.",
      "placeholder": "curl http://...",
      "acceptedAnswers": [
        "curl http://localhost:3000/items"
      ],
      "canonicalAnswer": "curl http://localhost:3000/items",
      "explanation": "The README uses this endpoint to verify the API. An empty database returns an empty JSON array.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Verification",
      "source": "1-commands-lab/README.md",
      "prompt": "Where does the Lab 1 README tell you to open Mongo Express?",
      "options": [
        "`http://localhost:8081`",
        "`http://localhost:27017`",
        "`http://localhost:3000/api-docs`",
        "`http://docker-lab-mongo:8081`"
      ],
      "correct": 0,
      "explanation": "Mongo Express is published on host port 8081. The MongoDB port 27017 is for database clients, not the web UI.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Cleanup",
      "source": "1-commands-lab/cmd.md",
      "prompt": "`docker rm -f docker-lab-app` can stop and remove the named container even if it is currently running.",
      "correct": true,
      "explanation": "The `-f` option force-removes a running container. Use it carefully: removing the container does not remove its image, and named volumes are separate resources.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Storage & Volumes",
      "source": "1-commands-lab/cmd.md",
      "prompt": "You try `docker volume rm mongo-data` while `docker-lab-mongo` is still using that volume. What should you expect?",
      "options": [
        "Docker refuses to remove the volume while it is in use",
        "Docker silently deletes the database files from the running container",
        "Docker stops every container on the host",
        "Docker converts the volume into a bind mount"
      ],
      "correct": 0,
      "explanation": "A volume cannot be removed while a container references it. Stop and remove the container first, then remove the volume only if you intend to delete its data.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "match",
      "difficulty": "Easy",
      "category": "Verification",
      "source": "1-commands-lab/README.md",
      "prompt": "Match each Lab 1 verification step with what it checks:",
      "pairs": [
        {
          "left": "`docker ps`",
          "right": "Whether the expected containers are running"
        },
        {
          "left": "`curl http://localhost:3000/items`",
          "right": "Whether the app's items API responds"
        },
        {
          "left": "Open Mongo Express",
          "right": "Whether the item is visible in the database UI"
        }
      ],
      "explanation": "The lab verifies the container processes, the API response, and the persisted database record through separate checks.",
      "assessmentArea": "repo-recall"
    }
  ]
});
