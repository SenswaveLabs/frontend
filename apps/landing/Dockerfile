# Build from the repository root:
#   docker build -f apps/landing/Dockerfile \
#     --build-arg NEXT_PUBLIC_API_URL=https://api.example.com \
#     --build-arg NEXT_PUBLIC_WEB_APP_URL=https://app.example.com \
#     -t senswave-landing:latest .

FROM node:26.15.1-slim AS builder
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install -g pnpm@11.11.0
WORKDIR /repo

COPY . .
RUN pnpm install --frozen-lockfile

# NEXT_PUBLIC_* values are inlined into the bundle at build time.
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_WEB_APP_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_WEB_APP_URL=$NEXT_PUBLIC_WEB_APP_URL
RUN pnpm turbo run build --filter=landing

FROM node:26.15.1-slim AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3001 \
    HOSTNAME=0.0.0.0
WORKDIR /app

COPY --from=builder --chown=node:node /repo/apps/landing/.next/standalone ./
COPY --from=builder --chown=node:node /repo/apps/landing/.next/static ./apps/landing/.next/static
COPY --from=builder --chown=node:node /repo/apps/landing/public ./apps/landing/public

USER node
EXPOSE 3001
CMD ["node", "apps/landing/server.js"]
