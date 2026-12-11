# Session 3: the items app's image, one instruction at a time.
# Build it from this folder, with the app as the build context:
#   docker build -t docker-lab-app:1.0 ../app

# 1. Start from an image that already has Node.js 22.
FROM node:22-alpine

# 2. Every following path is relative to this folder (created if missing).
WORKDIR /usr/src/app

# 3. The dependency list first, alone: this layer and the next one are only
#    rebuilt when package.json or package-lock.json change.
COPY package.json package-lock.json ./

# 4. Install exactly what the lock file says, without dev dependencies.
RUN npm ci --omit=dev

# 5. Then the source code: it changes often, so it comes last.
COPY . .

# 6. Documentation only: the app listens on 3000. Publishing is "-p".
EXPOSE 3000

# 7. The program, and its default argument. "docker run IMAGE x" replaces
#    CMD (the argument), not ENTRYPOINT.
ENTRYPOINT ["node"]
CMD ["server.js"]
