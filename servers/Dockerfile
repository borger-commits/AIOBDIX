FROM ghcr.io/pnpm/pnpm:12-alpine AS base
RUN pnpm runtime set node 24 -g

ARG APP

WORKDIR /usr/src/app
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/var/cache/pnpm \
    pnpm fetch --store-dir /var/cache/pnpm
COPY . .
RUN --mount=type=cache,id=pnpm,target=/var/cache/pnpm \
    pnpm install --offline --store-dir /var/cache/pnpm --frozen-lockfile


RUN pnpm --filter="${APP}..." build
RUN pnpm --filter="${APP}" --prod deploy /prod/app

FROM base AS app
WORKDIR /app
COPY --from=base /prod/app ./
CMD ["pnpm", "start"]
