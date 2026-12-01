window.Quiz.questionData.push({
  "id": "dockerfile",
  "title": "Dockerfile",
  "short": "Dockerfile",
  "description": "Instructions, layer caching, .dockerignore.",
  "questions": [
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "1-commands-lab/app/Dockerfile",
      "prompt": "Link each instruction from the lab\u2019s Dockerfile to its role:",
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
      "category": "Dockerfile",
      "source": "1-commands-lab/app/Dockerfile",
      "prompt": "Why does the Dockerfile copy the package manifests and install dependencies BEFORE copying the rest of the source?",
      "code": "COPY package.json package-lock.json ./\nRUN npm ci --omit=dev\nCOPY . .",
      "options": [
        "Docker forbids running `npm ci` after `COPY . .`",
        "Layer caching: dependencies are not reinstalled when only source code changes",
        "package.json must be copied by root before other files exist",
        "It shrinks the final image by 90%"
      ],
      "correct": 1,
      "explanation": "Docker reuses a cached layer while its instruction and input files are unchanged. Editing `server.js` only invalidates layers from `COPY . .` onward, so the slow `npm ci` layer is reused.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "1-commands-lab/app/.dockerignore",
      "prompt": "Listing `node_modules` and `.env` in `.dockerignore` keeps them out of the build context sent to the Docker daemon.",
      "correct": true,
      "explanation": "It works like `.gitignore` for `docker build`: builds get faster, host `node_modules` cannot overwrite the ones installed in the image, and secrets in `.env` are not copied into the image by `COPY . .`.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "1-commands-lab/app/Dockerfile",
      "prompt": "The lab builds with `docker build -t docker-lab-app ./app`. What can a later `COPY . .` instruction copy into the image?",
      "options": [
        "Files inside `./app` that are not excluded by `.dockerignore`",
        "Every file in the repository, including files above `./app`",
        "Only files already tracked by Git",
        "Files from the host only when a container is running"
      ],
      "correct": 0,
      "explanation": "The final argument, `./app`, is the build context. Docker can copy files from that context (subject to `.dockerignore`), but not from its parent directory.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dependencies",
      "source": "1-commands-lab/app/Dockerfile",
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
      "source": "1-commands-lab/app/Dockerfile",
      "prompt": "The `--omit=dev` option in `npm ci --omit=dev` leaves development-only packages out of the installed production dependencies.",
      "correct": true,
      "explanation": "The option omits packages listed under `devDependencies`, keeping the runtime image focused on packages needed by the application.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "artifact",
      "difficulty": "Advanced",
      "category": "Dockerfile Authoring",
      "source": "1-commands-lab/app/Dockerfile",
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
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dockerfile Exercise",
      "source": "4-sec-lab/app/Dockerfile",
      "prompt": "In the Lab 4 Dockerfile, the app runs as `node`. Which instruction copies the source files and assigns them to that user?",
      "code": "FROM node:22-alpine\nWORKDIR /usr/src/app\nUSER node\n___",
      "options": [
        "`COPY --chown=node:node . .`",
        "`COPY --user=node . .`",
        "`RUN chown=node:node COPY . .`",
        "`USER node COPY . .`"
      ],
      "correct": 0,
      "explanation": "`COPY --chown=node:node` sets the ownership of the copied files. That lets the non-root app user read them without making the process run as root.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "1-commands-lab/app/Dockerfile",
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
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "1-commands-lab/app/Dockerfile",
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
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "1-commands-lab/app/Dockerfile",
      "prompt": "The exec form `ENTRYPOINT [\"node\"]` starts Node directly instead of inserting a shell between Docker and the application process.",
      "correct": true,
      "explanation": "Exec form avoids the implicit shell used by shell-form instructions and gives the application process the expected signal-handling behavior.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "1-commands-lab/app/Dockerfile",
      "prompt": "What does a Dockerfile `HEALTHCHECK` do?",
      "options": [
        "Runs a check whose result contributes to the container's health status",
        "Automatically restarts the container whenever the check fails",
        "Publishes the container's port on the host",
        "Checks for vulnerabilities in the image during build"
      ],
      "correct": 0,
      "explanation": "A health check reports whether the container is healthy or unhealthy. It does not by itself restart an unhealthy container or publish a port.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Easy",
      "category": "Dockerfile",
      "source": "1-commands-lab/app/Dockerfile",
      "prompt": "What does a Dockerfile `LABEL` instruction add to an image?",
      "options": [
        "Key-value metadata such as an owner, version, or description",
        "A running process inside the container",
        "A host port mapping",
        "A writable database volume"
      ],
      "correct": 0,
      "explanation": "`LABEL` attaches metadata to an image. It does not start a process or configure host networking.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dockerfile",
      "source": "4-sec-lab/app/Dockerfile",
      "prompt": "A Dockerfile runs `USER node` before its final `CMD`. Which user runs the container's default command?",
      "options": [
        "The `node` user",
        "Always `root`, because CMD runs after the build",
        "The host user who ran `docker build`",
        "A MongoDB user named `node`"
      ],
      "correct": 0,
      "explanation": "`USER` sets the user for subsequent build instructions and the default runtime command. Lab 4 uses it so the Node application does not run as root.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Dockerfile Artifact Exercise",
      "source": "1-commands-lab/app/Dockerfile",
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
    }
  ]
});
