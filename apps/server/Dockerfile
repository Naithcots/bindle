FROM node:24-alpine AS base

FROM base AS builder
WORKDIR /app
RUN npm install -g turbo@^2

COPY . .

RUN turbo prune server --docker

FROM base AS installer
WORKDIR /app

COPY --from=builder /app/out/json .

RUN corepack enable pnpm
RUN pnpm install

COPY --from=builder /app/out/full .
RUN pnpm turbo build

FROM base AS runner
WORKDIR /app

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nodejs
USER nodejs

COPY --from=installer /app .

CMD ["node", "apps/server/dist/index.js"]
