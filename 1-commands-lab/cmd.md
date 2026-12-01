# Lab 1 command guide

Run these commands from the `1-commands-lab/` directory.
They create three containers:
MongoDB stores the data, the Node.js app serves the site/API,
and Mongo Express provides a browser-based database viewer.

## SET-UP

Create a user-defined network so the containers can find each other by name. Create the database volume separately from the MongoDB container
so its data can outlive that container.

```bash
docker network create docker-lab-network

docker volume create mongo-data
docker volume create mongo-config
```

## BUILD & RUN

Start with MongoDB, then build the app image,
then start the app and database viewer.
These commands are separate so you can see which image
and options are used for each service.

```bash
docker run -d --name docker-lab-mongo \
  --network docker-lab-network \
  -p 27017:27017 \
  -v mongo-data:/data/db \
  -v mongo-config:/data/configdb \
  mongo:7

docker build -t docker-lab-app ./app

docker run -d --name docker-lab-app \
  --network docker-lab-network \
  -p 3000:3000 \
  -e MONGO_HOST=docker-lab-mongo \
  -e MONGO_PORT=27017 \
  -e MONGO_DB=testdb \
  docker-lab-app

docker run -d --name docker-lab-mongo-express \
  --network docker-lab-network \
  -p 8081:8081 \
  -e ME_CONFIG_MONGODB_SERVER=docker-lab-mongo \
  -e ME_CONFIG_MONGODB_PORT=27017 \
  -e ME_CONFIG_BASICAUTH_USERNAME=admin \
  -e ME_CONFIG_BASICAUTH_PASSWORD=admin \
  --restart always mongo-express:1.0
```

### Reading the flags

| Flag or value | What it means here |
|---|---|
| `-d` | Run in the background (detached), returning control of your terminal. |
| `--name docker-lab-mongo` | Give this container a predictable name for commands and network lookups. |
| `--network docker-lab-network` | Connect the container to the shared network. The app can use `docker-lab-mongo` as its database host. |
| `-p 3000:3000` | Publish `HOST_PORT:CONTAINER_PORT`; open `localhost:3000` on your computer to reach port 3000 in the app container. |
| `-v mongo-data:/data/db` | Mount the Docker-managed `mongo-data` volume at MongoDB's data directory. |
| `-e MONGO_DB=testdb` | Set an environment variable inside the container; the app reads it as configuration. |
| `--restart always` | Ask Docker to restart Mongo Express when it stops. |
| `-f` in `docker rmi -f` | Force the image-removal request. The lab removes its containers first; use this only for the named lab images. |
| `mongo:7` | The image to run: `mongo` is the image name and `7` is its tag. |

For `docker run`, Docker creates and starts a container from the image named at the end of the
command. `docker build -t docker-lab-app ./app` is different: `-t` gives the built image a name,
and `./app` is the build context (the files Docker can use, including the Dockerfile).

Inside a container, `localhost` means that same container. The app therefore connects to
MongoDB using `docker-lab-mongo` on the shared network; your browser uses `localhost:3000`
because `-p` publishes the app's port to your computer.

## CLEAN-UP

The commands below stop and remove the containers, then remove their images, volumes, and network.
You can remove a network only after its containers have been removed.

> **This deletes the lab's database data.** In particular, removing `mongo-data` permanently
> removes the saved items. Skip the volume-removal command if you want to keep them.

```bash
docker stop docker-lab-app docker-lab-mongo docker-lab-mongo-express

docker rm docker-lab-app docker-lab-mongo docker-lab-mongo-express

docker rmi -f docker-lab-app mongo:7 mongo-express:1.0

docker volume rm mongo-data mongo-config

docker network rm docker-lab-network
```

To check which resources remain, run:

```bash
docker ps -a && docker image ls && docker volume ls && docker network ls
```

The lists may include unrelated resources from other projects. Look for the names used in this lab (`docker-lab-*`, `mongo-data`, and `mongo-config`) rather than expecting Docker to show no resources at all.
