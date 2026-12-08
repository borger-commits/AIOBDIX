FROM ghcr.io/pnpm/pnpm:12-alpine AS base
RUN pnpm runtime set node 24 -g

ARG APP
COPY . /usr/src/app
WORKDIR /usr/src/app
RUN --mount=type=cache,id=pnpm,target=/var/cache/pnpm \
    pnpm install --store-dir /var/cache/pnpm --frozen-lockfile
RUN pnpm run -r build
RUN pnpm --filter="${APP}" build
RUN pnpm deploy --filter="${APP}" --prod /prod/app

FROM base AS app
WORKDIR /app
COPY --from=base /prod/app ./
CMD ["pnpm", "start"]
