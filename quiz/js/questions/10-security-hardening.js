// Session 10: Security hardening
window.Quiz.questionData.push({
  "id": "security",
  "title": "Session 10: Security hardening",
  "short": "Security",
  "description": "Non-root, read-only filesystem, capabilities, no-new-privileges, Compose secrets, MongoDB auth and least privilege.",
  "questions": [
    {
      "type": "match",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Hardening",
      "source": "10-security-hardening/compose.yaml",
      "prompt": "Match each hardening setting of the app with what it achieves:",
      "pairs": [
        {
          "left": "read_only: true",
          "right": "The image's files cannot be changed at runtime"
        },
        {
          "left": "tmpfs: /tmp",
          "right": "One writable folder, in memory"
        },
        {
          "left": "cap_drop: [ALL]",
          "right": "No Linux capabilities, even for root inside"
        },
        {
          "left": "no-new-privileges:true",
          "right": "setuid programs cannot raise privileges"
        },
        {
          "left": "USER node (in the image)",
          "right": "The process does not run as root"
        }
      ],
      "explanation": "Each one removes something an attacker could use after breaking into the app."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Secrets",
      "source": "10-security-hardening/compose.yaml",
      "prompt": "How does the app get MongoDB's password in Session 10?",
      "options": [
        "From the file `/run/secrets/mongo_app_password`, whose path is in `MONGO_PASSWORD_FILE`",
        "From the `MONGO_PASSWORD` environment variable in `.env`",
        "From a build argument",
        "Mongo Express passes it on"
      ],
      "correct": 0,
      "explanation": "A secret mounted as a file does not show up in `docker inspect`, in the environment of child processes, or in logs that dump the environment."
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "assessmentArea": "artifact-application",
      "category": "Secrets",
      "source": "10-security-hardening/README.md",
      "prompt": "After Session 10, `docker inspect docker-lab-app-1` shows the database password among the container's environment variables.",
      "correct": false,
      "explanation": "The environment holds only `MONGO_PASSWORD_FILE`, a path. That is the point of file-based secrets."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Security",
      "source": "10-security-hardening/mongo-init.js",
      "prompt": "Why does the app connect as `appuser` instead of the MongoDB root account?",
      "options": [
        "appuser is faster than root",
        "Least privilege: appuser only has the readWrite role on testdb, so a leaked app credential does far less damage",
        "MongoDB refuses root logins from Node.js",
        "Mongo Express requires it"
      ],
      "correct": 1,
      "explanation": "The root account is only for administration. Giving the app a narrowly scoped user is the principle of least privilege: Session 10 shows `appuser` cannot even list the users of the admin database.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Encryption",
      "source": "10-security-hardening/compose.yaml",
      "prompt": "Enabling MongoDB authentication with `mongod --auth` also encrypts database traffic between the app and MongoDB.",
      "correct": false,
      "explanation": "`--auth` requires clients to authenticate, but authentication is not transport encryption. TLS must be configured separately when traffic needs encryption in transit.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Identity",
      "source": "10-security-hardening/compose.yaml",
      "prompt": "The app container runs as the Linux user `node` and connects to MongoDB as `appuser`. What do these names represent?",
      "options": [
        "`node` is the container process's operating-system user; `appuser` is a MongoDB database account",
        "Both are MongoDB accounts with identical permissions",
        "`node` is the Docker Hub account and `appuser` is the host operating-system user",
        "`appuser` is the container process user and `node` is the database name"
      ],
      "correct": 0,
      "explanation": "The `USER` in the image controls the app process inside its container. MongoDB authentication is separate and uses the database account created by `mongo-init.js`.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "assessmentArea": "artifact-application",
      "category": "Capabilities",
      "source": "10-security-hardening/README.md",
      "prompt": "`docker compose exec -u root app chown root /tmp/ok` fails with `Operation not permitted`. Why, if it runs as root?",
      "options": [
        "`cap_drop: [ALL]` removed CAP_CHOWN: root without capabilities cannot change file owners",
        "The filesystem is read-only",
        "Only the node user may run chown",
        "tmpfs files cannot change owner"
      ],
      "correct": 0,
      "explanation": "Root's powers are a set of capabilities. Dropped, \"root\" inside the container is much weaker."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "assessmentArea": "repo-recall",
      "category": "MongoDB",
      "source": "10-security-hardening/README.md",
      "prompt": "Why must `mongo-init.js` and new passwords come with `docker compose down -v` when the data volume already exists?",
      "options": [
        "Init scripts and the root password are applied only when MongoDB starts on an empty data folder",
        "MongoDB re-reads them on every start",
        "Compose caches the secrets",
        "The init script deletes the volume"
      ],
      "correct": 0,
      "explanation": "The official image runs `/docker-entrypoint-initdb.d` scripts only on first initialization. That is also why Session 10 uses a new volume, `mongo-data-auth`."
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Secrets",
      "source": "10-security-hardening/README.md",
      "prompt": "Why should real production passwords not be stored in a committed `.env` file or passed as ordinary container environment variables?",
      "options": [
        "They may be exposed through source control, process configuration, or Docker inspection; use an appropriate secrets-management mechanism",
        "Docker automatically encrypts every `.env` file before committing it",
        "Environment variables cannot be read by the application",
        "MongoDB rejects passwords that come from environment variables"
      ],
      "correct": 0,
      "explanation": "The lab's credentials are for local learning only. `.env` is convenient configuration, not a secrets vault, and values passed into a container may be visible to users with Docker access.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "assessmentArea": "repo-recall",
      "category": "Secrets",
      "source": "10-security-hardening/README.md",
      "prompt": "Write the command, run from `10-security-hardening`, that generates the two random passwords into `secrets/`.",
      "placeholder": "./make-secrets.sh ...",
      "acceptedAnswers": [
        "./make-secrets.sh",
        "sh make-secrets.sh",
        "bash make-secrets.sh"
      ],
      "canonicalAnswer": "./make-secrets.sh",
      "explanation": "It uses `openssl rand`, writes files with mode 600, and never overwrites existing ones."
    }
  ]
});
