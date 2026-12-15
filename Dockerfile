# Online game server (rooms + quiz + also serves the web version of the game).
FROM node:20-alpine
WORKDIR /app
COPY package.json ./
# Only what the server and the web client need (skip Electron / electron-builder).
RUN npm install --omit=dev --ignore-scripts --no-audit --no-fund \
 && npm install --no-save --ignore-scripts --no-audit --no-fund three@0.170.0 katex@0.16.11
COPY scripts ./scripts
COPY server ./server
COPY client ./client
RUN node scripts/vendor.mjs && rm -rf node_modules/three node_modules/katex
ENV NODE_ENV=production PORT=3000
EXPOSE 3000
USER node
CMD ["node", "server/server.js"]
