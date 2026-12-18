# Build from the repository root:
#   docker build -f apps/web/Dockerfile \
#     --build-arg NEXT_PUBLIC_API_URL=https://api.example.com \
#     --build-arg NEXT_PUBLIC_GOOGLE_CLIENT_ID=<client-id> \
#     --build-arg BACKEND_API_URL=https://api.example.com \
#     -t senswave-web:latest .

FROM node:26.15.1-slim AS builder
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install -g pnpm@11.11.0
WORKDIR /repo

COPY . .
RUN pnpm install --frozen-lockfile

# NEXT_PUBLIC_* values are inlined into the bundle and rewrites are
# resolved at build time, so all of these must be known here.
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID
ARG BACKEND_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_GOOGLE_CLIENT_ID=$NEXT_PUBLIC_GOOGLE_CLIENT_ID \
    BACKEND_API_URL=$BACKEND_API_URL
RUN pnpm turbo run build --filter=web

FROM node:26.15.1-slim AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
WORKDIR /app

COPY --from=builder --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=builder --chown=node:node /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=node:node /repo/apps/web/public ./apps/web/public

USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
