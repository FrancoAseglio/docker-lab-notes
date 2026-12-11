# Session 5: build, tag and push the app to a registry.
#   make help
# By default the registry is the local one (localhost:5001). For Docker Hub:
#   docker login
#   make push REGISTRY=docker.io/<your-docker-hub-user>

REGISTRY ?= localhost:5001
IMAGE    ?= docker-lab-app
VERSION  ?= 1.1

.PHONY: help registry build push pull run clean

help: ## Show the targets
	@grep -E '^[a-z-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-10s %s\n", $$1, $$2}'

registry: ## Start the local registry on localhost:5001
	docker run -d --name docker-lab-registry -p 5001:5000 \
	  -v docker-lab-registry-data:/var/lib/registry --restart unless-stopped registry:3.1.4

build: ## Build the app image as $(REGISTRY)/$(IMAGE):$(VERSION)
	docker build -t $(REGISTRY)/$(IMAGE):$(VERSION) ../app

push: build ## Build, then push it
	docker push $(REGISTRY)/$(IMAGE):$(VERSION)

pull: ## Pull it back from the registry
	docker pull $(REGISTRY)/$(IMAGE):$(VERSION)

run: ## Run it on port 3002, on the network of Session 2
	docker run -d --name docker-lab-app-$(VERSION) --network docker-lab-network -p 3002:3000 \
	  -e MONGO_HOST=docker-lab-mongo -e MONGO_PORT=27017 -e MONGO_DB=testdb \
	  $(REGISTRY)/$(IMAGE):$(VERSION)

clean: ## Remove the container and the local copy of the image (not the registry)
	-docker rm -f docker-lab-app-$(VERSION)
	-docker image rm $(REGISTRY)/$(IMAGE):$(VERSION)
