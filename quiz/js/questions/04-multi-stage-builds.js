// Session 4: Base images and multi-stage builds
window.Quiz.questionData.push({
  "id": "multi-stage",
  "title": "Session 4: Base images and multi-stage builds",
  "short": "Multi-stage",
  "description": "Full, slim, alpine and distroless bases, multi-stage builds, --target, images without a shell.",
  "questions": [
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "04-multi-stage-builds/README.md",
      "prompt": "What is the main benefit of a multi-stage Docker build?",
      "options": [
        "The final image can copy only required artifacts from a build stage, leaving build tools behind",
        "It automatically creates multiple running containers",
        "It makes every image layer writable",
        "It replaces the need for a build context"
      ],
      "correct": 0,
      "explanation": "A later `FROM` can start a clean stage and use `COPY --from=...` to bring in selected build outputs. Compilers and other build-only tools need not be present in the final image.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "repo-recall",
      "category": "Base images",
      "source": "04-multi-stage-builds/README.md",
      "prompt": "Session 4 builds the same app on four bases. Which one gave the largest image?",
      "options": [
        "`node:22` (full Debian, about 1.7 GB)",
        "`node:22-slim`",
        "`node:22-alpine`",
        "`gcr.io/distroless/nodejs22-debian12:nonroot`"
      ],
      "correct": 0,
      "explanation": "The full image carries compilers and about 1,600 programs; slim and alpine drop most of them, and distroless keeps only Node and its libraries."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Distroless",
      "source": "04-multi-stage-builds/README.md",
      "prompt": "`docker exec docker-lab-app-distroless sh` fails. Why?",
      "options": [
        "The distroless image has no shell at all: `exec: \"sh\": executable file not found in $PATH`",
        "The container runs as non-root, and only root may open a shell",
        "Distroless containers refuse exec",
        "sh is there, but the container is read-only"
      ],
      "correct": 0,
      "explanation": "Distroless images contain the runtime and nothing else: no shell, no package manager. Less to attack, and debugging needs other tools (Session 8)."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Multi-stage",
      "source": "04-multi-stage-builds/Dockerfile",
      "prompt": "In Session 4's multi-stage Dockerfile, the `deps` stage's npm and shell end up in the final image.",
      "correct": false,
      "explanation": "Only what `COPY --from=deps` copies (node_modules) reaches the final stage. Everything else in `deps` is left behind."
    },
    {
      "type": "command",
      "difficulty": "Advanced",
      "assessmentArea": "repo-recall",
      "category": "Multi-stage",
      "source": "04-multi-stage-builds/README.md",
      "prompt": "Write the command that builds ONLY the `deps` stage of `Dockerfile` (in the current folder) from `../app`, tagged `docker-lab-app:deps`.",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker build --target deps -t docker-lab-app:deps -f Dockerfile ../app",
        "docker build --target deps -t docker-lab-app:deps ../app -f Dockerfile",
        "docker build -t docker-lab-app:deps --target deps -f Dockerfile ../app",
        "docker build -f Dockerfile --target deps -t docker-lab-app:deps ../app",
        "docker build -q --target deps -t docker-lab-app:deps ../app -f Dockerfile"
      ],
      "canonicalAnswer": "docker build --target deps -t docker-lab-app:deps -f Dockerfile ../app",
      "explanation": "`--target` stops the build at the named stage: useful to debug a stage, or for a test stage in CI."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Distroless",
      "source": "04-multi-stage-builds/README.md",
      "prompt": "The distroless `:nonroot` image runs the app as which user?",
      "options": [
        "UID 65532 (`nonroot`)",
        "root",
        "node (UID 1000)",
        "The user who built the image"
      ],
      "correct": 0,
      "explanation": "`process.getuid()` prints 65532: the `:nonroot` variant sets that user in the image config, so no `USER` line is needed."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "fundamentals",
      "category": "Base images",
      "source": "04-multi-stage-builds/README.md",
      "prompt": "Why is a smaller base image usually safer, not just faster to pull?",
      "options": [
        "Fewer packages means fewer components that can have known vulnerabilities, and fewer tools for an attacker",
        "Small images are scanned automatically by Docker Hub",
        "Small images run with fewer privileges",
        "Small images cannot be modified at runtime"
      ],
      "correct": 0,
      "explanation": "Each package is a potential CVE and a potential tool for an intruder. Session 11 shows it in numbers: the full `node:22` image has hundreds of HIGH findings."
    }
  ]
});
