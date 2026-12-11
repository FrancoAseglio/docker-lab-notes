window.Quiz.questionData.push({
  "id": "lab4-security",
  "title": "Lab 4 \u00b7 Security",
  "short": "Security",
  "description": "Non-root user, MongoDB auth, least privilege.",
  "questions": [
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Security",
      "source": "4-sec-lab/docker-compose.yaml",
      "prompt": "Match each hardening setting in Lab 4 with what it achieves:",
      "pairs": [
        {
          "left": "USER node",
          "right": "Runs the app process without root privileges"
        },
        {
          "left": "COPY --chown=node:node . .",
          "right": "Makes the copied app files owned by the non-root user"
        },
        {
          "left": "mongod --auth",
          "right": "Requires clients to authenticate to MongoDB"
        },
        {
          "left": "\"127.0.0.1:27017:27017\"",
          "right": "Publishes the port only on the host\u2019s loopback interface"
        }
      ],
      "explanation": "Each one reduces the blast radius: a compromised app is not root, files are owned correctly, the DB rejects anonymous clients, and MongoDB is not reachable from other machines.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "command",
      "difficulty": "Easy",
      "category": "Security",
      "source": "4-sec-lab/README.md",
      "prompt": "Write the Compose command that shows which user the `app` service runs as (it should print `node`).",
      "placeholder": "docker compose ...",
      "acceptedAnswers": [
        "docker compose exec app whoami"
      ],
      "canonicalAnswer": "docker compose exec app whoami",
      "explanation": "`docker compose exec <service> <command>` runs a command inside the running service container. Printing `node` instead of `root` confirms the `USER node` instruction took effect.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Security",
      "source": "4-sec-lab/app/config/mongo-init.js",
      "prompt": "Why does the app connect as `appuser` instead of the MongoDB root account?",
      "options": [
        "appuser is faster than root",
        "Least privilege: appuser only has the readWrite role on testdb, so a leaked app credential does far less damage",
        "MongoDB refuses root logins from Node.js",
        "Mongo Express requires it"
      ],
      "correct": 1,
      "explanation": "The root account is only used for administration (and by Mongo Express). Giving the app a narrowly scoped user is the principle of least privilege.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "category": "Security",
      "source": "4-sec-lab/README.md",
      "prompt": "You edited the passwords in `.env` AFTER the first `docker compose up -d`, and now the app says authentication failed. Why, and what is the fix?",
      "options": [
        "Compose caches `.env`; run `docker compose build --no-cache`",
        "MongoDB creates its users only when the data volume is empty, so the old passwords are still stored; run `docker compose down --volumes` and start again",
        "Mongo Express resets the passwords on startup; restart it",
        "The password must be at least 20 characters"
      ],
      "correct": 1,
      "explanation": "The init script in `/docker-entrypoint-initdb.d` and the `MONGO_INITDB_ROOT_*` variables only run on first initialisation of an empty data directory. Resetting the volume (which deletes the data) lets it run again.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Security",
      "source": "4-sec-lab/docker-compose.yaml",
      "prompt": "In Lab 4, `mongo-init.js` is mounted with a `:ro` suffix, so the container can read the script but not modify it.",
      "correct": true,
      "explanation": "This is a bind mount of a single host file into `/docker-entrypoint-initdb.d/`. `:ro` makes it read-only inside the container, another small least-privilege touch.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "tf",
      "difficulty": "Easy",
      "category": "Security",
      "source": "README.md",
      "prompt": "The credentials in these labs (such as `admin` / `admin`) are fine for local learning but should not be reused anywhere real.",
      "correct": true,
      "explanation": "The root README says so explicitly. In Lab 4 you are also asked to replace the `change-me-*` placeholders before running.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Authentication",
      "source": "4-sec-lab/docker-compose.yaml",
      "prompt": "What does `ME_CONFIG_BASICAUTH_USERNAME` protect in this lab?",
      "options": [
        "The Mongo Express web interface; MongoDB still has its own authentication",
        "The Docker daemon API on the host",
        "The MongoDB data volume from being deleted",
        "The app's HTTP API routes"
      ],
      "correct": 0,
      "explanation": "Mongo Express Basic Auth protects access to its web UI. MongoDB authentication is a separate control configured with its own users and credentials.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Networking",
      "source": "4-sec-lab/docker-compose.yaml",
      "prompt": "MongoDB is published to the host as `127.0.0.1:27017:27017`. The app still connects to the `mongodb` service. Why?",
      "options": [
        "The loopback address limits host-side publishing; containers on the Compose network can still reach MongoDB by service name",
        "Binding to `127.0.0.1` disables MongoDB authentication",
        "The app bypasses the network and reads the MongoDB volume directly",
        "Compose automatically changes the binding to `0.0.0.0` for the app"
      ],
      "correct": 0,
      "explanation": "The host port is restricted to the local machine, while the app-to-database connection uses the private Compose network and the `mongodb` service name.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "match",
      "difficulty": "Intermediate",
      "category": "Least Privilege",
      "source": "4-sec-lab/docker-compose.yaml",
      "prompt": "Match each identity or setting with its role in the Lab 4 stack:",
      "pairs": [
        {
          "left": "`appuser`",
          "right": "Application account with `readWrite` access to `testdb`"
        },
        {
          "left": "MongoDB root account",
          "right": "Administrative account used by Mongo Express"
        },
        {
          "left": "`user: \"node\"`",
          "right": "Runs the app process without root privileges"
        }
      ],
      "explanation": "The app uses a narrowly scoped database account, Mongo Express uses the administrative credentials, and the app process itself runs as a non-root user.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Configuration",
      "source": "4-sec-lab/docker-compose.yaml",
      "prompt": "Changing a password in `.env` and recreating only the MongoDB container guarantees the existing MongoDB user is updated.",
      "correct": false,
      "explanation": "The Mongo image initialization scripts create users only when the data directory is first initialized. Existing users remain in the persistent volume; changing the password requires a database update or resetting the volume, which deletes its data.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "category": "Authentication",
      "source": "4-sec-lab/app/config/mongo-init.js",
      "prompt": "The `mongo-init.js` script gives `appuser` the `readWrite` role on `testdb`. What is the security benefit?",
      "options": [
        "A compromised app credential has database access limited to the application's database rather than administrative access",
        "The app can no longer write records to `testdb`",
        "MongoDB becomes reachable only from the host",
        "The role encrypts the database password in `.env`"
      ],
      "correct": 0,
      "explanation": "Granting only the role and database the application needs follows least privilege and limits the impact of a leaked application credential.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Secrets",
      "source": "4-sec-lab/docker-compose.yaml",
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
      "type": "tf",
      "difficulty": "Intermediate",
      "category": "Encryption",
      "source": "4-sec-lab/docker-compose.yaml",
      "prompt": "Enabling MongoDB authentication with `mongod --auth` also encrypts database traffic between the app and MongoDB.",
      "correct": false,
      "explanation": "`--auth` requires clients to authenticate, but authentication is not transport encryption. TLS must be configured separately when traffic needs encryption in transit.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "category": "Networking",
      "source": "4-sec-lab/docker-compose.yaml",
      "prompt": "What is the role of `--bind_ip_all` in the MongoDB command, given the Compose port mapping starts with `127.0.0.1`?",
      "options": [
        "MongoDB listens on interfaces inside its container; the host port mapping separately limits host-side access to loopback",
        "It publishes MongoDB on every host interface, overriding the `127.0.0.1` mapping",
        "It disables authentication for containers on the Compose network",
        "It binds MongoDB to the app container's filesystem"
      ],
      "correct": 0,
      "explanation": "`--bind_ip_all` allows MongoDB to accept connections on the container's network interfaces. The published host port is a separate setting and remains bound to host loopback.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Identity",
      "source": "4-sec-lab/docker-compose.yaml",
      "prompt": "The app container runs as the Linux user `node` and connects to MongoDB as `appuser`. What do these names represent?",
      "options": [
        "`node` is the container process's operating-system user; `appuser` is a MongoDB database account",
        "Both are MongoDB accounts with identical permissions",
        "`node` is the Docker Hub account and `appuser` is the host operating-system user",
        "`appuser` is the container process user and `node` is the database name"
      ],
      "correct": 0,
      "explanation": "The Compose `user` setting controls the app process inside its container. MongoDB authentication is separate and uses the database account configured for the app.",
      "assessmentArea": "fundamentals"
    },
    {
      "type": "mcq",
      "difficulty": "Advanced",
      "category": "Authentication",
      "source": "4-sec-lab/docker-compose.yaml",
      "prompt": "The MongoDB init script creates a user in the database named by `MONGO_INITDB_DATABASE`. What can happen if that value does not match the database used for authentication by the app?",
      "options": [
        "The user may be created in a different database, so authentication against the app's expected database can fail",
        "Compose automatically renames the user's database",
        "The MongoDB root account is removed",
        "The mismatch only changes which host port MongoDB uses"
      ],
      "correct": 0,
      "explanation": "The init script selects a database before creating the user, and the app specifies an authentication database. Those settings must agree with the database where the user was created.",
      "assessmentArea": "artifact-application"
    },
    {
      "type": "command",
      "difficulty": "Advanced",
      "category": "Verification",
      "source": "4-sec-lab/README.md",
      "prompt": "After adding an item, write the README's command that attempts an unauthenticated query from inside MongoDB. In this lab, it should fail because authentication is required.",
      "placeholder": "docker compose exec ...",
      "acceptedAnswers": [
        "docker compose exec mongodb mongosh testdb --quiet --eval \"db.items.find().toArray()\""
      ],
      "canonicalAnswer": "docker compose exec mongodb mongosh testdb --quiet --eval \"db.items.find().toArray()\"",
      "explanation": "The MongoDB service is started with `--auth`. Running the query without a database username and password verifies that anonymous access is rejected.",
      "assessmentArea": "repo-recall"
    },
    {
      "type": "mcq",
      "difficulty": "Intermediate",
      "category": "Authentication",
      "source": "4-sec-lab/docker-compose.yaml",
      "prompt": "A user can sign in to Mongo Express, but the UI cannot connect to MongoDB. Which Compose variables configure Mongo Express's database login rather than its web UI login?",
      "options": [
        "`ME_CONFIG_MONGODB_ADMINUSERNAME` and `ME_CONFIG_MONGODB_ADMINPASSWORD`",
        "`ME_CONFIG_BASICAUTH_USERNAME` and `ME_CONFIG_BASICAUTH_PASSWORD`",
        "`MONGO_APP_USERNAME` and `MONGO_APP_PASSWORD`",
        "`APP_PORT_EXTERNAL` and `MONGO_PORT_EXTERNAL`"
      ],
      "correct": 0,
      "explanation": "Mongo Express has separate credentials for its web Basic Auth and for connecting to MongoDB. In this lab it connects using the MongoDB administrative credentials.",
      "assessmentArea": "artifact-application"
    }
  ]
});
