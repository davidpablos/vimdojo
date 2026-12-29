FROM node:22-alpine

WORKDIR /app

COPY --chown=node:node package.json index.html ./
COPY --chown=node:node scripts/serve.mjs ./scripts/serve.mjs
COPY --chown=node:node styles ./styles
COPY --chown=node:node src ./src

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=4173

USER node
EXPOSE 4173

CMD ["node", "scripts/serve.mjs"]
