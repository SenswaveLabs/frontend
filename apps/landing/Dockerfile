# syntax=docker/dockerfile:1.7

FROM ghcr.io/pnpm/pnpm:11.11.0 AS build

RUN pnpm runtime set node 26.15.1 -g
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile

RUN pnpm exec turbo run build --filter=landing

FROM node:26.15.1-slim AS runtime
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3001
WORKDIR /app

# The app starts with node. npm is not used, and its bundled packages have known vulnerabilities.
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

COPY --from=build --chown=node:node /app/apps/landing/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/landing/public ./apps/landing/public
COPY --from=build --chown=node:node /app/apps/landing/.next/static ./apps/landing/.next/static
COPY --from=build --chown=node:node /app/apps/landing/.next/server ./apps/landing/.next/server

USER node
EXPOSE 3001
CMD ["node", "--enable-source-maps", "apps/landing/server.js"]
