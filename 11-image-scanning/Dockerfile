# Session 11: the app's image without the tools it never runs.
#   docker build -t docker-lab-app:slimmed ../app -f Dockerfile
# Same as ../app/Dockerfile, plus one RUN that deletes npm, npx, yarn and
# corepack once the dependencies are installed: the scanner's findings in
# them disappear with them.
FROM node:22-alpine
WORKDIR /usr/src/app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
           /opt/yarn-* /usr/local/bin/yarn /usr/local/bin/yarnpkg
COPY --chown=node:node . .
EXPOSE 3000
USER node
ENTRYPOINT ["node"]
CMD ["server.js"]
