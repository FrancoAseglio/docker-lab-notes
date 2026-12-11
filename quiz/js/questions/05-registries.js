// Session 5: Registries, tags and digests
window.Quiz.questionData.push({
  "id": "registries",
  "title": "Session 5: Registries, tags and digests",
  "short": "Registries",
  "description": "A local registry, tagging and pushing, tags that move, pulling by digest, a Makefile.",
  "questions": [
    {
      "type": "command",
      "difficulty": "Intermediate",
      "assessmentArea": "repo-recall",
      "category": "Tags",
      "source": "05-registries/README.md",
      "prompt": "Write the command that gives `docker-lab-app:1.0` the name it needs to be pushed to the local registry on port 5001.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker tag docker-lab-app:1.0 localhost:5001/docker-lab-app:1.0",
        "docker image tag docker-lab-app:1.0 localhost:5001/docker-lab-app:1.0"
      ],
      "canonicalAnswer": "docker tag docker-lab-app:1.0 localhost:5001/docker-lab-app:1.0",
      "explanation": "The registry is part of the image name. Without a host in front, Docker assumes Docker Hub."
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "assessmentArea": "repo-recall",
      "category": "Push",
      "source": "05-registries/README.md",
      "prompt": "Write the command that uploads `localhost:5001/docker-lab-app:1.0` to its registry.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker push localhost:5001/docker-lab-app:1.0",
        "docker image push localhost:5001/docker-lab-app:1.0"
      ],
      "canonicalAnswer": "docker push localhost:5001/docker-lab-app:1.0",
      "explanation": "The name tells Docker which registry to push to."
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "assessmentArea": "repo-recall",
      "category": "Registry",
      "source": "05-registries/README.md",
      "prompt": "Why does the lab registry listen on port 5001 instead of the usual 5000?",
      "options": [
        "On macOS, port 5000 is taken by AirPlay Receiver",
        "The registry image only supports 5001",
        "Docker Hub uses 5000",
        "Ports below 5001 need root"
      ],
      "correct": 0,
      "explanation": "`-p 5001:5000` keeps the registry on its usual port inside the container, and publishes it on a free one."
    },
    {
      "type": "tf",
      "difficulty": "Advanced",
      "assessmentArea": "fundamentals",
      "category": "Digests",
      "source": "05-registries/README.md",
      "prompt": "After a tag is moved to a new image, pulling the OLD digest still returns the old image.",
      "correct": true,
      "explanation": "A digest is the hash of the content, so it can only ever mean that content. Session 5 pushes distroless under `1.0`, then pulls the old digest and still gets the alpine image."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Image Tags",
      "source": "05-registries/README.md",
      "prompt": "Does the `latest` tag guarantee that an image is the newest version of an application?",
      "options": [
        "No. `latest` is just a conventional tag and publishers decide what it points to",
        "Yes. Docker compares application versions and moves `latest` automatically",
        "Yes, but only for images built from a Makefile",
        "No. The `latest` tag is reserved for local images and cannot be pushed"
      ],
      "correct": 0,
      "explanation": "Tags are names assigned by publishers. Docker does not determine semantic version order or automatically move `latest` to the newest release.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Registry",
      "source": "05-registries/README.md",
      "prompt": "After `docker push localhost:5001/docker-lab-app:1.0` succeeds, the local image is automatically deleted.",
      "correct": false,
      "explanation": "A push uploads image data to the registry but does not remove local image references. The local image remains available until explicitly removed.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Registry Workflow",
      "source": "05-registries/Makefile",
      "prompt": "Match each image command with its main action:",
      "pairs": [
        {
          "left": "`docker build`",
          "right": "Create an image from a build context and Dockerfile"
        },
        {
          "left": "`docker tag`",
          "right": "Add another name to a local image"
        },
        {
          "left": "`docker push`",
          "right": "Upload a named image to a registry"
        },
        {
          "left": "`docker pull`",
          "right": "Download a named image from a registry"
        }
      ],
      "explanation": "Building, naming, uploading, and downloading are separate operations. The Makefile combines them into targets but each Docker command has a distinct role.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Makefile",
      "source": "05-registries/Makefile",
      "prompt": "The Makefile has `REGISTRY ?= localhost:5001`. What does `make push REGISTRY=docker.io/alice` do?",
      "options": [
        "Builds, tags and pushes the image to Docker Hub as `docker.io/alice/docker-lab-app:1.1`",
        "Pushes to both registries",
        "Fails: `?=` variables cannot be overridden",
        "Changes the default in the Makefile"
      ],
      "correct": 0,
      "explanation": "`?=` sets a default only; a value on the command line wins. The same targets work for any registry."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "assessmentArea": "repo-recall",
      "category": "Registry API",
      "source": "05-registries/README.md",
      "prompt": "Write the `curl` command that lists the tags of `docker-lab-app` in the local registry.",
      "placeholder": "curl ...",
      "acceptedAnswers": [
        "curl -s localhost:5001/v2/docker-lab-app/tags/list",
        "curl localhost:5001/v2/docker-lab-app/tags/list",
        "curl -s http://localhost:5001/v2/docker-lab-app/tags/list",
        "curl http://localhost:5001/v2/docker-lab-app/tags/list"
      ],
      "canonicalAnswer": "curl -s localhost:5001/v2/docker-lab-app/tags/list",
      "explanation": "Registries speak a plain HTTP API: `/v2/_catalog` lists repositories, `/v2/<name>/tags/list` their tags."
    }
  ]
});
