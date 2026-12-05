FROM node:24-trixie-slim

ENV PNPM_HOME=/pnpm

COPY --from=ghcr.io/pnpm/pnpm:12 /opt/pnpm /opt/pnpm
RUN for bin in pnpm pn pnpx pnx; do ln -s "/opt/pnpm/$bin" "/usr/local/bin/$bin"; done

WORKDIR /app/functions

COPY functions/package.json functions/pnpm-lock.yaml functions/pnpm-workspace.yaml ./

RUN --mount=type=cache,target=/pnpm/store pnpm install --frozen-lockfile

ENTRYPOINT ["pnpm", "run", "build:watch", "--preserveWatchOutput"]
