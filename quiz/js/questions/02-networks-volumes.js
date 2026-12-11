// Session 2: Networks and volumes
window.Quiz.questionData.push({
  "id": "networks-volumes",
  "title": "Session 2: Networks and volumes",
  "short": "Networks & Volumes",
  "description": "Container DNS, user-defined networks, named and anonymous volumes, bind mounts, backups.",
  "questions": [
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Networks",
      "source": "02-networks-volumes/README.md",
      "prompt": "On the default `bridge` network, a container can reach another one by its container name.",
      "correct": false,
      "explanation": "The default bridge has no built-in DNS: `ping docker-lab-mongo` fails with `bad address`. User-defined networks such as `docker-lab-network` resolve container names."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Networks",
      "source": "02-networks-volumes/README.md",
      "prompt": "Mongo Express connects to `mongodb://docker-lab-mongo:27017`. Why does that name work?",
      "options": [
        "Both containers are on the user-defined network `docker-lab-network`, whose DNS resolves container names",
        "Docker adds every container name to your Mac's /etc/hosts",
        "Mongo Express scans the network for port 27017",
        "Because port 27017 is published with -p"
      ],
      "correct": 0,
      "explanation": "Docker's embedded DNS server answers for container names on user-defined networks. MongoDB is not published at all; it is reached only through the network."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "assessmentArea": "repo-recall",
      "category": "Networks",
      "source": "02-networks-volumes/README.md",
      "prompt": "Write the command that creates the network used by Session 2's containers.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker network create docker-lab-network"
      ],
      "canonicalAnswer": "docker network create docker-lab-network",
      "explanation": "A user-defined bridge network: containers on it can reach each other by name."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "assessmentArea": "repo-recall",
      "category": "Volumes",
      "source": "02-networks-volumes/README.md",
      "prompt": "Write the command that creates the named volume for MongoDB's data in Session 2.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker volume create docker-lab-mongo-data"
      ],
      "canonicalAnswer": "docker volume create docker-lab-mongo-data",
      "explanation": "Docker manages where a named volume lives; `docker run -v docker-lab-mongo-data:/data/db` mounts it."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Volumes",
      "source": "02-networks-volumes/README.md",
      "prompt": "You ran `docker run -d mongo:8.0` without `-v`, and a volume with a long random name appeared. Why?",
      "options": [
        "The image declares `VOLUME /data/db`, so Docker creates an anonymous volume for it",
        "Docker always creates a volume for every container",
        "MongoDB creates Docker volumes itself",
        "The volume holds the image's layers"
      ],
      "correct": 0,
      "explanation": "An image's `VOLUME` instruction makes Docker mount an anonymous volume there. It is easy to forget: `docker rm -v` removes it together with the container."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Storage & Volumes",
      "source": "02-networks-volumes/README.md",
      "prompt": "What is the key difference between a named volume (`-v docker-lab-mongo-data:/data/db`) and a bind mount (`-v \"$PWD/backup\":/backup`)?",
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
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Storage & Volumes",
      "source": "02-networks-volumes/README.md",
      "prompt": "If you remove the `docker-lab-mongo` container but keep the `docker-lab-mongo-data` volume, a new container mounting that volume sees the same items.",
      "correct": true,
      "explanation": "A named volume is managed separately from a container. Removing the container does not delete `docker-lab-mongo-data`; the data is deleted only if you explicitly remove the volume.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Storage & Volumes",
      "source": "02-networks-volumes/README.md",
      "prompt": "You run `docker volume rm docker-lab-mongo-data` while `docker-lab-mongo` is still using it. What should you expect?",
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
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "artifact-application",
      "category": "Bind mounts",
      "source": "02-networks-volumes/README.md",
      "prompt": "Session 2 backs up the database with a throwaway container. Why does `backup/testdb.archive` appear on your Mac?",
      "code": "docker run --rm --network docker-lab-network -v \"$PWD/backup\":/backup mongo:8.0 \\\n  mongodump --uri mongodb://docker-lab-mongo:27017/testdb --archive=/backup/testdb.archive",
      "options": [
        "`-v \"$PWD/backup\":/backup` is a bind mount: what the container writes to /backup lands in that folder",
        "mongodump uploads the archive to Docker Desktop, which syncs it",
        "`--rm` copies the container's files out before removing it",
        "The named volume is shared with the Mac"
      ],
      "correct": 0,
      "explanation": "A bind mount maps a host path into the container. The container is removed afterwards (`--rm`), but the file was written to your disk."
    }
  ]
});
