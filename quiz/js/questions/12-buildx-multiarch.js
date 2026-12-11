// Session 12: Multi-platform images with buildx
window.Quiz.questionData.push({
  "id": "buildx",
  "title": "Session 12: Multi-platform images with buildx",
  "short": "buildx",
  "description": "Builders, image indexes, amd64 and arm64 under one tag, emulation, cache mounts.",
  "questions": [
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Image index",
      "source": "12-buildx-multiarch/README.md",
      "prompt": "A tag pushed with `--platform linux/amd64,linux/arm64` points to what?",
      "options": [
        "An image index: a list of one manifest per platform",
        "Two images glued into one large one",
        "The amd64 image, with arm64 as a fallback",
        "Whichever platform was built last"
      ],
      "correct": 0,
      "explanation": "`docker pull` reads the index and picks the entry for the machine. `docker buildx imagetools inspect` shows the list."
    },
    {
      "type": "command",
      "difficulty": "Intermediate",
      "assessmentArea": "repo-recall",
      "category": "Builders",
      "source": "12-buildx-multiarch/README.md",
      "prompt": "Write the command that creates the builder `docker-lab-builder` with the docker-container driver (the lab also adds `--driver-opt network=host`).",
      "placeholder": "docker ...",
      "acceptedAnswers": [
        "docker buildx create --name docker-lab-builder --driver docker-container",
        "docker buildx create --name docker-lab-builder --driver docker-container --driver-opt network=host",
        "docker buildx create --driver docker-container --name docker-lab-builder",
        "docker buildx create --driver docker-container --name docker-lab-builder --driver-opt network=host"
      ],
      "canonicalAnswer": "docker buildx create --name docker-lab-builder --driver docker-container",
      "explanation": "The docker-container driver runs BuildKit in its own container, with emulators for foreign platforms."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "artifact-application",
      "category": "Emulation",
      "source": "12-buildx-multiarch/README.md",
      "prompt": "On an Apple Silicon Mac, `docker run --platform linux/amd64 localhost:5001/docker-lab-app:1.2 ...` prints `exec format error`. What does it mean?",
      "options": [
        "The amd64 binary cannot run: the engine has no emulator for that platform",
        "The image is corrupted",
        "The registry sent the wrong image",
        "The build for amd64 failed"
      ],
      "correct": 0,
      "explanation": "The image is fine (the builder ran its steps under its own QEMU). Turning on Rosetta in Docker Desktop, or installing binfmt handlers, lets the engine run it too."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "assessmentArea": "fundamentals",
      "category": "Push",
      "source": "12-buildx-multiarch/README.md",
      "prompt": "After `docker buildx build --platform linux/amd64,linux/arm64 --push ...`, the image appears in `docker image ls`.",
      "correct": false,
      "explanation": "`--push` sends the result straight to the registry. To get a single platform into the engine, use `--load`."
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "artifact-application",
      "category": "Cache mounts",
      "source": "12-buildx-multiarch/Dockerfile",
      "prompt": "What does `RUN --mount=type=cache,target=/root/.npm npm ci ...` add over the normal layer cache?",
      "options": [
        "npm's download cache survives between builds, so a re-run of `npm ci` downloads nothing it already has",
        "It stores node_modules in the image twice",
        "It makes the layer cache permanent",
        "It shares node_modules with the host"
      ],
      "correct": 0,
      "explanation": "The layer cache is all or nothing. A cache mount keeps a folder in BuildKit between builds, never in the image. Step 5's count: 136 downloads, then 0."
    },
    {
      "type": "tf",
      "difficulty": "Advanced",
      "assessmentArea": "fundamentals",
      "category": "Cache mounts",
      "source": "12-buildx-multiarch/README.md",
      "prompt": "`docker buildx build --no-cache` still reuses the content of cache mounts.",
      "correct": false,
      "explanation": "In Session 12, a `--no-cache` build downloaded all 136 packages again: it ignores cache mounts too."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "repo-recall",
      "category": "Attestations",
      "source": "12-buildx-multiarch/README.md",
      "prompt": "`imagetools inspect` lists two extra entries with `Platform: unknown/unknown`. What are they?",
      "options": [
        "Attestations: the provenance BuildKit records for each variant",
        "Broken builds",
        "Platforms the builder could not detect",
        "Layers shared by both platforms"
      ],
      "correct": 0,
      "explanation": "BuildKit adds a provenance attestation per image by default; `--provenance=false` turns it off."
    }
  ]
});
