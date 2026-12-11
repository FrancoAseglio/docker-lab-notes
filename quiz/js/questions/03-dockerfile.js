// Session 3: Write a Dockerfile
window.Quiz.questionData.push({
  "id": "dockerfile",
  "title": "Session 3: Write a Dockerfile",
  "short": "Dockerfile",
  "description": "Instructions, layers and the build cache, .dockerignore, ENTRYPOINT vs. CMD.",
  "questions": [
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "03-dockerfile/Dockerfile",
      "prompt": "Link each instruction from the lab’s Dockerfile to its role:",
      "pairs": [
        {
          "left": "FROM node:22-alpine",
          "right": "Chooses the base image to build on"
        },
        {
          "left": "WORKDIR /usr/src/app",
          "right": "Sets the working directory for the following instructions"
        },
        {
          "left": "RUN npm ci --omit=dev",
          "right": "Executes at build time and creates a new image layer"
        },
        {
          "left": "EXPOSE 3000",
          "right": "Documents the listening port without publishing it"
        },
        {
          "left": "ENTRYPOINT [\"node\"]",
          "right": "The fixed executable started with the container"
        },
        {
          "left": "CMD [\"server.js\"]",
          "right": "Default arguments that `docker run` can override"
        }
      ],
      "explanation": "`EXPOSE` is documentation only; you still need `-p` (or `ports:` in Compose) to publish a port. `ENTRYPOINT` + `CMD` combine into `node server.js`, and anything after the image name in `docker run` replaces `CMD`.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dockerfile Artifact Exercise",
      "source": "03-dockerfile/Dockerfile.naive",
      "prompt": "This Dockerfile reinstalls dependencies whenever any source file changes. Which ordering improves cache reuse?",
      "code": "COPY . .\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev",
      "options": [
        "`COPY package.json package-lock.json ./` then `RUN npm ci --omit=dev` then `COPY . .`",
        "`RUN npm ci --omit=dev` then `COPY . .` then `COPY package.json package-lock.json ./`",
        "`COPY . .` then `RUN npm ci --omit=dev` then `COPY package.json package-lock.json ./`",
        "`CMD [\"npm\", \"ci\", \"--omit=dev\"]` then `COPY . .`"
      ],
      "correct": 0,
      "explanation": "Copying the dependency manifests first lets Docker reuse the install layer when only application source changes. The source copy comes after dependency installation.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "03-dockerfile/Dockerfile.dockerignore",
      "prompt": "Listing `node_modules` and `.env` in `.dockerignore` keeps them out of the build context sent to the Docker daemon.",
      "correct": true,
      "explanation": "It works like `.gitignore` for `docker build`: builds get faster, host `node_modules` cannot overwrite the ones installed in the image, and secrets in `.env` are not copied into the image by `COPY . .`.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "artifact-application",
      "category": "Build context",
      "source": "03-dockerfile/README.md",
      "prompt": "Session 3 builds with `docker build -f Dockerfile -t docker-lab-app:1.0 ../app`. Which `.dockerignore` applies?",
      "options": [
        "`Dockerfile.dockerignore`, next to the Dockerfile given with -f",
        "Only `../app/.dockerignore`, the one at the root of the context",
        "None: -f disables .dockerignore",
        "Both, merged"
      ],
      "correct": 0,
      "explanation": "BuildKit first looks for `<Dockerfile name>.dockerignore` next to the Dockerfile, and only falls back to the context's `.dockerignore` when there is none."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dependencies",
      "source": "03-dockerfile/Dockerfile",
      "prompt": "Why does the lab use `npm ci` after copying `package-lock.json` into the image?",
      "options": [
        "It installs the dependency versions recorded in the lockfile and is suitable for repeatable builds",
        "It updates every dependency to its newest version",
        "It publishes the container's port",
        "It copies the source code into the running container"
      ],
      "correct": 0,
      "explanation": "`npm ci` installs from the lockfile and fails if the package manifest and lockfile disagree, helping builds use a consistent dependency set.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "Dependencies",
      "source": "03-dockerfile/Dockerfile",
      "prompt": "The `--omit=dev` option in `npm ci --omit=dev` leaves development-only packages out of the installed production dependencies.",
      "correct": true,
      "explanation": "The option omits packages listed under `devDependencies`, keeping the runtime image focused on packages needed by the application.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "03-dockerfile/Dockerfile",
      "prompt": "The exec form `ENTRYPOINT [\"node\"]` starts Node directly instead of inserting a shell between Docker and the application process.",
      "correct": true,
      "explanation": "Exec form avoids the implicit shell used by shell-form instructions and gives the application process the expected signal-handling behavior.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "ENTRYPOINT and CMD",
      "source": "03-dockerfile/README.md",
      "prompt": "The image has `ENTRYPOINT [\"node\"]` and `CMD [\"server.js\"]`. What does `docker run --rm docker-lab-app:1.0 --version` run?",
      "options": [
        "`node --version`",
        "`server.js --version`",
        "`node server.js --version`",
        "`--version` as a shell command"
      ],
      "correct": 0,
      "explanation": "Arguments after the image name replace `CMD`, not `ENTRYPOINT`. To replace the entrypoint itself, use `--entrypoint` (Session 3 runs `--entrypoint whoami`)."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Users",
      "source": "03-dockerfile/README.md",
      "prompt": "Session 3's image, built without a `USER` instruction, runs the app as root.",
      "correct": true,
      "explanation": "`docker run --rm --entrypoint whoami docker-lab-app:1.0` prints `root`. Session 10 (and the Dockerfile in `app/`) add `USER node`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "03-dockerfile/Dockerfile",
      "prompt": "A non-sensitive value is needed only while building an image and should not be saved as a default runtime environment variable. Which Dockerfile instruction is intended for it?",
      "options": [
        "`ARG`",
        "`ENV`",
        "`EXPOSE`",
        "`VOLUME`"
      ],
      "correct": 0,
      "explanation": "`ARG` defines a build-time argument. `ENV` persists as an environment variable for containers created from the image. Do not use build arguments as a secure place for secrets.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "artifact",
      "difficulty": "Advanced",
      "category": "Dockerfile Authoring",
      "source": "app/Dockerfile",
      "prompt": "Write a complete Dockerfile for the Node app. Assume the build context contains package.json, package-lock.json, and server.js. Use the node:22-alpine base, install production dependencies reproducibly before copying the app, run as the non-root node user, expose port 3000, and start server.js.",
      "placeholder": "# Write your complete Dockerfile here",
      "checks": [
        {
          "label": "Uses the specified Node Alpine base image",
          "pattern": "^FROM\\s+node:22-alpine\\s*$"
        },
        {
          "label": "Sets the application working directory",
          "pattern": "^WORKDIR\\s+/usr/src/app\\s*$"
        },
        {
          "label": "Copies manifests, installs locked production dependencies, then copies the app",
          "pattern": "^[\\s\\S]*^COPY\\s+(?:package\\.json\\s+package-lock\\.json|package\\*\\.json)\\s+\\.\\/?\\s*$[\\s\\S]*^RUN\\s+npm\\s+ci\\s+--omit=dev\\s*$[\\s\\S]*^COPY(?:\\s+--chown=node:node)?\\s+\\.\\s+\\.\\/?\\s*$"
        },
        {
          "label": "Runs the application as the non-root node user",
          "pattern": "^USER\\s+node\\s*$"
        },
        {
          "label": "Documents container port 3000",
          "pattern": "^EXPOSE\\s+3000\\s*$"
        },
        {
          "label": "Starts node server.js using exec-form instructions",
          "pattern": "(?:^ENTRYPOINT\\s+\\[\\s*\"node\"\\s*\\]\\s*$[\\s\\S]*^CMD\\s+\\[\\s*\"server\\.js\"\\s*\\]\\s*$|^CMD\\s+\\[\\s*\"node\"\\s*,\\s*\"server\\.js\"\\s*\\]\\s*$)"
        }
      ],
      "canonicalAnswer": "FROM node:22-alpine\nWORKDIR /usr/src/app\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev\nCOPY --chown=node:node . .\nUSER node\nEXPOSE 3000\nENTRYPOINT [\"node\"]\nCMD [\"server.js\"]",
      "explanation": "The rubric checks the full build sequence, runtime user, exposed port, and exec-form startup. This is a pattern-based check rather than a Dockerfile parser, so review the model solution if your equivalent syntax is not recognized. `COPY --chown` also ensures the non-root user owns the copied source.",
      "assessmentArea": "artifact-application"
    }
  ]
});
