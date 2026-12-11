# Session 4: a multi-stage build.
#   docker build -t docker-lab-app:distroless ../app
#
# Stage 1 has npm and a shell, and installs the dependencies.
# Stage 2 starts from an image with only the Node.js runtime: no shell, no
# package manager, no npm. Only what COPY --from brings over ends up in it.

FROM node:22-slim AS deps
WORKDIR /usr/src/app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM gcr.io/distroless/nodejs22-debian12:nonroot AS runtime
WORKDIR /usr/src/app
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY . .
EXPOSE 3000
# The distroless image's ENTRYPOINT is already "node"; CMD is its argument.
CMD ["server.js"]
