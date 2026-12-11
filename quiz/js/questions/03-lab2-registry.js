window.Quiz.questionData.push({
  "id": "lab2-registry",
  "title": "Lab 2 \u00b7 Container registry",
  "short": "Registry",
  "description": "Tagging, pushing to Docker Hub, Makefile targets.",
  "questions": [
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Registry",
      "source": "2-container-registry-lab/Makefile",
      "prompt": "Write the command that gives the local image `docker-lab-app:local` a second name, `alice/docker-lab-app:v1`, ready for Docker Hub.",
      "placeholder": "docker tag ...",
      "hint": "docker tag SOURCE_IMAGE TARGET_IMAGE",
      "acceptedAnswers": [
        "docker tag docker-lab-app:local alice/docker-lab-app:v1",
        "docker image tag docker-lab-app:local alice/docker-lab-app:v1"
      ],
      "canonicalAnswer": "docker tag docker-lab-app:local alice/docker-lab-app:v1",
      "explanation": "`docker tag` does not copy the image; it adds another name pointing to the same image. The `username/` prefix is what tells Docker which Docker Hub account the image belongs to.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Registry",
      "source": "2-container-registry-lab/Makefile",
      "prompt": "Write the command that uploads the image `alice/docker-lab-app:v1` to Docker Hub.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker push alice/docker-lab-app:v1",
        "docker image push alice/docker-lab-app:v1"
      ],
      "canonicalAnswer": "docker push alice/docker-lab-app:v1",
      "explanation": "`docker push` uploads the layers of the tagged image to the registry. You must be logged in first (`docker login`).",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Registry",
      "source": "2-container-registry-lab/README.md",
      "prompt": "`make docker-push` fails with `unauthorized` / `access denied`. What do you check?",
      "options": [
        "Run `docker login`, and set DOCKER_USER in the Makefile to your own Docker Hub username",
        "Run `make clean` to delete the remote repository first",
        "Change the left side of `-p` to a free port",
        "Restart MongoDB"
      ],
      "correct": 0,
      "explanation": "The push needs an authenticated session and an image name under your own namespace (`<user>/docker-lab-app:<tag>`). The default `DOCKER_USER` belongs to the repo author.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Registry",
      "source": "2-container-registry-lab/README.md",
      "prompt": "After you push an image and later run `make clean`, what is still left?",
      "options": [
        "Local containers",
        "Local images",
        "The repository on Docker Hub",
        "The `docker-lab-network` network"
      ],
      "correct": 2,
      "explanation": "`make clean` removes local containers, images, volumes, and the network. It never touches the remote repository; delete that manually on hub.docker.com.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "Registry",
      "source": "2-container-registry-lab/README.md",
      "prompt": "`make all` works without a Docker Hub account, because it only builds and runs locally.",
      "correct": false,
      "explanation": "`make all` runs `docker-build`, `docker-push` and `docker-run`, so the push step needs an account and `docker login`. Without one, run `make docker-build docker-run`.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Makefile",
      "source": "2-container-registry-lab/Makefile",
      "prompt": "The Makefile defines `TAG := $(DOCKER_USER)/$(IMAGE_NAME):$(TIMESTAMP)`. What does this produce?",
      "options": [
        "A Docker Hub image name under the configured user, with a timestamp as its tag",
        "A local container name that includes the current date",
        "A Docker network name based on the image",
        "A tag that always points to the `latest` image"
      ],
      "correct": 0,
      "explanation": "The variables combine into a registry-ready reference such as `francoaseglio/docker-lab-app:20261201_213000`.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Image Tags",
      "source": "2-container-registry-lab/Makefile",
      "prompt": "Match each image reference or command with its role in the Makefile workflow:",
      "pairs": [
        {
          "left": "`docker-lab-app:local`",
          "right": "Local image built for the lab"
        },
        {
          "left": "`$(DOCKER_USER)/docker-lab-app:$(TIMESTAMP)`",
          "right": "Timestamped image name prepared for the registry"
        },
        {
          "left": "`docker push`",
          "right": "Uploads the tagged image to the registry"
        }
      ],
      "explanation": "The Makefile builds the local tag, adds the timestamped registry name with `docker tag`, and then pushes that name.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Makefile",
      "source": "2-container-registry-lab/Makefile",
      "prompt": "After `make docker-push`, `make docker-run` starts the timestamped Docker Hub image.",
      "correct": false,
      "explanation": "The `docker-run` target uses `$(IMAGE_NAME):local`. Pushing adds a registry tag, but this Makefile still runs the locally built `docker-lab-app:local` image.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Registry",
      "source": "2-container-registry-lab/Makefile",
      "prompt": "The image `docker-lab-app:local` is already built. Write the command the Makefile uses to add the registry tag `alice/docker-lab-app:v2` before pushing.",
      "placeholder": "docker tag ...",
      "acceptedAnswers": [
        "docker tag docker-lab-app:local alice/docker-lab-app:v2",
        "docker image tag docker-lab-app:local alice/docker-lab-app:v2"
      ],
      "canonicalAnswer": "docker tag docker-lab-app:local alice/docker-lab-app:v2",
      "explanation": "`docker tag SOURCE TARGET` adds another name for the local image. The target's account namespace and tag determine where that reference will be pushed.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Registry",
      "source": "2-container-registry-lab/README.md",
      "prompt": "Before pushing an image to Docker Hub, write the command that authenticates your Docker CLI.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker login"
      ],
      "canonicalAnswer": "docker login",
      "explanation": "The registry checks the account associated with the local Docker CLI session before accepting a push.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "category": "Registry",
      "source": "2-container-registry-lab/README.md",
      "prompt": "On a second machine, write the command that downloads the public image `alice/docker-lab-app:v1` from Docker Hub.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker pull alice/docker-lab-app:v1",
        "docker image pull alice/docker-lab-app:v1"
      ],
      "canonicalAnswer": "docker pull alice/docker-lab-app:v1",
      "explanation": "`docker pull` downloads the referenced image into the local image store. You can then create a container from it with `docker run`.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Build Workflow",
      "source": "2-container-registry-lab/Makefile",
      "prompt": "What does `make docker-build` do in the Lab 2 Makefile?",
      "options": [
        "Builds `docker-lab-app:local` from the `./app` build context on this machine",
        "Builds and pushes the image to Docker Hub",
        "Downloads the image from Docker Hub and starts MongoDB",
        "Creates a timestamped tag without building an image"
      ],
      "correct": 0,
      "explanation": "The target runs `docker build -t docker-lab-app:local ./app`. Pushing is a separate target, `docker-push`.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Registry",
      "source": "2-container-registry-lab/Makefile",
      "prompt": "After `docker push alice/docker-lab-app:v1` succeeds, the local image is automatically deleted.",
      "correct": false,
      "explanation": "A push uploads image data to the registry but does not remove local image references. The local image remains available until explicitly removed.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Registry Workflow",
      "source": "2-container-registry-lab/Makefile",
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
      "category": "Image Tags",
      "source": "2-container-registry-lab/Makefile",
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
    }
  ]
});
