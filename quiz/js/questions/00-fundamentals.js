// Docker fundamentals
window.Quiz.questionData.push({
  "id": "fundamentals",
  "title": "Docker fundamentals",
  "short": "Fundamentals",
  "description": "Images, containers, the daemon, namespaces and cgroups, storage, restart policies.",
  "questions": [
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "Architecture",
      "prompt": "A Docker Image is a read-only template, whereas a Docker Container adds a thin writable layer on top of the image when started.",
      "correct": true,
      "explanation": "Images consist of immutable, stacked read-only layers. When you run a container, Docker adds a thin read-write layer on top, so changes inside the container do not modify the underlying image.",
      "assessmentArea": "fundamentals",
      "source": "README.md"
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Architecture",
      "prompt": "Which component listens for Docker API requests and manages images, containers, networks, and volumes?",
      "options": [
        "The Docker Daemon (dockerd)",
        "Docker Hub Registry",
        "Dockerfile Parser",
        "container-init shim"
      ],
      "correct": 0,
      "explanation": "The Docker daemon (dockerd) runs in the background on the host, exposes the API, and does the work of building, running, and distributing containers. The `docker` CLI is just a client talking to it. (This is why \"Cannot connect to the Docker daemon\" means Docker is not running.)",
      "assessmentArea": "fundamentals",
      "source": "README.md"
    },
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "Architecture",
      "prompt": "Unlike Virtual Machines, Docker containers share the host OS kernel instead of booting a separate guest operating system.",
      "correct": true,
      "explanation": "Containers isolate processes with Linux namespaces and cgroups while sharing the host kernel, so they start in milliseconds and use far less RAM and disk than VMs.",
      "assessmentArea": "fundamentals",
      "source": "README.md"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Images",
      "source": "app/Dockerfile",
      "prompt": "What is the key difference between an image tag such as `node:22-alpine` and an image digest?",
      "options": [
        "A tag is a human-readable name that can be moved to another image; a digest identifies exact image content",
        "A tag identifies exact image content; a digest is a user-defined alias",
        "Tags work only locally, while digests work only on Docker Hub",
        "A digest is the writable layer created when a container starts"
      ],
      "correct": 0,
      "explanation": "Tags are convenient labels, but their target can change. A digest is content-addressed, so it identifies a specific image and is useful when you need reproducible deployments.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Container Lifecycle",
      "source": "01-images-containers/README.md",
      "prompt": "A container named `docker-lab-web` is stopped but still exists. Which command starts that existing container rather than creating a new one?",
      "options": [
        "`docker start docker-lab-app`",
        "`docker run docker-lab-app`",
        "`docker build docker-lab-app`",
        "`docker pull docker-lab-app`"
      ],
      "correct": 0,
      "explanation": "`docker start` starts an existing stopped container. `docker run` creates a new container from an image and then starts it.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Container Lifecycle",
      "source": "01-images-containers/README.md",
      "prompt": "When a container's main process exits, Docker removes the container automatically, so it cannot be inspected afterward.",
      "correct": false,
      "explanation": "The container usually remains in the `Exited` state and can be listed with `docker ps -a` or inspected with `docker logs`. Automatic removal happens only when it was started with `--rm`.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Storage",
      "source": "02-networks-volumes/README.md",
      "prompt": "Match each kind of container storage with its behavior:",
      "pairs": [
        {
          "left": "Image layer",
          "right": "Read-only content shared by containers created from the image"
        },
        {
          "left": "Container writable layer",
          "right": "Writable changes tied to that container and removed with it"
        },
        {
          "left": "Named volume",
          "right": "Docker-managed data that can outlive a container"
        }
      ],
      "explanation": "The image supplies read-only layers, a container adds a writable layer, and a named volume stores data separately so it can survive container replacement.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Architecture",
      "source": "09-resource-limits/README.md",
      "prompt": "Which statement best describes namespaces and cgroups in container isolation?",
      "options": [
        "Namespaces isolate views of resources; cgroups account for and limit resource use",
        "Namespaces limit CPU and memory; cgroups provide container name resolution",
        "Both are Docker image formats used to package a container",
        "Namespaces create virtual machines; cgroups boot their guest operating systems"
      ],
      "correct": 0,
      "explanation": "Namespaces provide isolation for views such as processes and networks. Control groups (cgroups) account for and can constrain resource consumption such as CPU and memory.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Container Lifecycle",
      "source": "08-debugging/README.md",
      "prompt": "`docker stop` gives the main process a chance to shut down gracefully before Docker forcefully terminates it after a timeout.",
      "correct": true,
      "explanation": "Docker first sends the configured stop signal (SIGTERM by default), waits for the grace period, and then sends SIGKILL if the process has not exited.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Container Lifecycle",
      "source": "01-images-containers/README.md",
      "prompt": "What does `docker run --rm alpine echo done` do after the command finishes?",
      "options": [
        "Automatically removes the container after it exits",
        "Removes the Alpine image from the local machine",
        "Deletes every stopped container",
        "Restarts the container until the command succeeds"
      ],
      "correct": 0,
      "explanation": "`--rm` removes that container when its process exits. It does not remove the image or other containers.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Container Lifecycle",
      "source": "01-images-containers/README.md",
      "prompt": "You want to open a second shell in a running container without reconnecting to its main process. Which command fits?",
      "options": [
        "`docker exec -it docker-lab-app sh`",
        "`docker attach docker-lab-app`",
        "`docker image inspect docker-lab-app`",
        "`docker start docker-lab-app`"
      ],
      "correct": 0,
      "explanation": "`docker exec` starts a new process in the running container. `docker attach` connects your terminal to the container's existing main process.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "Images",
      "source": "05-registries/README.md",
      "prompt": "`docker pull mongo:8.0` downloads an image but does not create or start a container.",
      "correct": true,
      "explanation": "`docker pull` downloads an image from a registry. A container is created separately with a command such as `docker run`.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Restart Policies",
      "source": "07-compose-healthchecks/README.md",
      "prompt": "Match each restart policy with its general behavior:",
      "pairs": [
        {
          "left": "`no`",
          "right": "Do not automatically restart the container"
        },
        {
          "left": "`on-failure`",
          "right": "Restart after a non-zero exit"
        },
        {
          "left": "`unless-stopped`",
          "right": "Restart unless the container was explicitly stopped"
        }
      ],
      "explanation": "Restart policies control whether Docker restarts a container after it exits. They do not fix an application that repeatedly fails.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Cleanup",
      "source": "08-debugging/README.md",
      "prompt": "What does `docker system prune` leave alone by default?",
      "options": [
        "Volumes",
        "Stopped containers",
        "Unused networks",
        "Dangling images"
      ],
      "correct": 0,
      "explanation": "The default prune does not remove volumes. Prune commands can remove useful stopped containers, networks, images, or build cache, so review their scope before confirming.",
      "assessmentArea": "fundamentals"
    }
  ]
});
