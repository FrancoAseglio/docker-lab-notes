# Session 12: the app's image, for several platforms, with an npm cache
# that survives between builds.
#   docker buildx build --builder docker-lab-builder --platform linux/amd64,linux/arm64 \
#     -t localhost:5001/docker-lab-app:1.2 --push -f Dockerfile ../app
FROM node:22-alpine
WORKDIR /usr/src/app
COPY package.json package-lock.json ./
# A cache mount: npm's download cache lives in BuildKit, outside the image.
# When the lock file changes, npm ci re-downloads only what is new.
# NPM_LOGLEVEL=http makes npm print every download (Step 4).
ARG NPM_LOGLEVEL=notice
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --prefer-offline --loglevel "$NPM_LOGLEVEL"
COPY --chown=node:node . .
EXPOSE 3000
USER node
ENTRYPOINT ["node"]
CMD ["server.js"]
