// Session 1: Images and containers
window.Quiz.questionData.push({
  "id": "images-containers",
  "title": "Session 1: Images and containers",
  "short": "Images & Containers",
  "description": "Pull, run, publish a port, exec, diff, the container lifecycle, PID 1.",
  "questions": [
    {
      "type": "command",
      "difficulty": "Easy",
      "assessmentArea": "repo-recall",
      "category": "Running",
      "source": "01-images-containers/README.md",
      "prompt": "Write the Session 1 command that starts nginx `1.30-alpine` in the background as `docker-lab-web`, reachable on port 8088 of your machine (nginx listens on 80).",
      "placeholder": "docker ...",
      "hint": "The order is host:container.",
      "acceptedAnswers": [
        "docker run -d --name docker-lab-web -p 8088:80 nginx:1.30-alpine",
        "docker run --name docker-lab-web -d -p 8088:80 nginx:1.30-alpine",
        "docker run -d -p 8088:80 --name docker-lab-web nginx:1.30-alpine",
        "docker container run -d --name docker-lab-web -p 8088:80 nginx:1.30-alpine"
      ],
      "canonicalAnswer": "docker run -d --name docker-lab-web -p 8088:80 nginx:1.30-alpine",
      "explanation": "`-p HOST:CONTAINER`: the left side is the port on your machine, the right side is the port the process listens on inside the container."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "assessmentArea": "artifact-application",
      "category": "Ports",
      "source": "01-images-containers/README.md",
      "prompt": "A container was started with `-p 8088:80`. Which URL reaches nginx from your browser?",
      "options": [
        "http://localhost:8088",
        "http://localhost:80",
        "http://docker-lab-web:80",
        "http://localhost:8088:80"
      ],
      "correct": 0,
      "explanation": "The host side of the mapping is 8088. Port 80 exists only inside the container's own network namespace."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Writable layer",
      "source": "01-images-containers/README.md",
      "prompt": "You edit `index.html` inside `docker-lab-web` with `docker exec`, then run `docker rm -f docker-lab-web` and start a new container from the same image. What does the page show?",
      "options": [
        "The original nginx welcome page",
        "Your edited page, because exec changes the image",
        "An error: the image was modified and must be rebuilt",
        "Your edited page, until the image is pulled again"
      ],
      "correct": 0,
      "explanation": "Changes go to the container's writable layer, which is deleted with the container. The image itself is read-only; `docker diff` showed exactly what was in that layer."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Writable layer",
      "source": "01-images-containers/README.md",
      "prompt": "Write the command that lists the files added (A), changed (C) and deleted (D) in the container `docker-lab-web`, compared with its image.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker diff docker-lab-web",
        "docker container diff docker-lab-web"
      ],
      "canonicalAnswer": "docker diff docker-lab-web",
      "explanation": "`docker diff` shows the content of the writable layer: what the running container has changed on top of its image."
    },
    {
      "type": "tf",
      "difficulty": "Easy",
      "assessmentArea": "fundamentals",
      "category": "Lifecycle",
      "source": "01-images-containers/README.md",
      "prompt": "`docker stop` followed by `docker start` keeps the changes made in the container's writable layer.",
      "correct": true,
      "explanation": "Stopping does not remove the container, so its writable layer stays. Only `docker rm` deletes it."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "PID 1",
      "source": "01-images-containers/README.md",
      "prompt": "What does `docker run --rm alpine:3.25 ps` show?",
      "options": [
        "A single process, `ps` itself, as PID 1",
        "Every process running on your machine",
        "All processes of all running containers",
        "Nothing: `ps` needs `-it`"
      ],
      "correct": 0,
      "explanation": "A container has its own PID namespace: the command you start is PID 1 and sees only its own process tree. `--rm` then removes the container when the command exits."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "assessmentArea": "repo-recall",
      "category": "Logs",
      "source": "01-images-containers/README.md",
      "prompt": "Write the command that shows the output (access log) of the container `docker-lab-web`.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker logs docker-lab-web",
        "docker container logs docker-lab-web"
      ],
      "canonicalAnswer": "docker logs docker-lab-web",
      "explanation": "Docker captures what the main process writes to stdout and stderr; nginx's image sends its access log there."
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Lifecycle",
      "source": "01-images-containers/README.md",
      "prompt": "Match each command with what it does to `docker-lab-web`:",
      "pairs": [
        {
          "left": "docker stop",
          "right": "Sends SIGTERM, then SIGKILL after a timeout; the container stays"
        },
        {
          "left": "docker start",
          "right": "Starts an existing, stopped container again"
        },
        {
          "left": "docker rm -f",
          "right": "Stops it if needed and deletes it, with its writable layer"
        },
        {
          "left": "docker exec",
          "right": "Runs an extra process inside the running container"
        }
      ],
      "explanation": "A container lives on after it stops: `docker ps -a` still lists it, and `docker start` brings it back with its files."
    }
  ]
});
