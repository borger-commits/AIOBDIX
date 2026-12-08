# Servers Workspace Structure

## Layout

- `apps/` contains independent Stremio addons. Each app owns its manifest, addon handlers, server entry point, source-specific services, schemas, and local utilities.
- `packages/shared/` contains functionality shared across addons, including metadata access, health checks, shared schemas, and constants.
- `packages/utils/` contains reusable addon helpers, including stream building, target filtering, and shared constants.
- The workspace root contains the pnpm workspace and shared TypeScript configuration.

## Addon Source Layout

Addon source files live under `apps/<addon>/src/`:

- `addon.ts` defines Stremio handlers and coordinates metadata, source services, filtering, and stream construction.
- `server.ts` exposes the addon interface through the HTTP server.
- `manifest.ts` and `constants.ts` define addon metadata and app-specific constants.
- `service.ts` or `services/` contains source-specific data fetching and service logic. Follow the existing layout in the app being changed.
- `schema/` contains validation schemas and source data types.
- `utils.ts` contains app-local transformations and helpers.

Keep addon-specific behavior in its app. Put code in `packages/shared/` or `packages/utils/` only when it is genuinely reused across apps; do not make one addon depend on another.

## Validation

Run checks from this workspace root. Each addon defines its own scripts in its `package.json`; for example:

```sh
pnpm --filter @stream/ctgmovies typecheck
pnpm --filter @stream/ctgmovies build
```

Use the corresponding app's package scripts when working on another addon.
