FROM node:26-trixie-slim

ENV PNPM_HOME=/pnpm
ENV PATH="$PNPM_HOME/bin:$PATH"

COPY --from=ghcr.io/pnpm/pnpm:12 /opt/pnpm /opt/pnpm
RUN for bin in pnpm pn pnpx pnx; do ln -s "/opt/pnpm/$bin" "/usr/local/bin/$bin"; done

RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
    --mount=type=cache,target=/var/lib/apt/lists,sharing=locked \
    apt-get update && apt-get install -y --no-install-recommends openjdk-25-jre-headless

WORKDIR /app

RUN pnpm add -g firebase-tools

RUN firebase setup:emulators:database && \
    firebase setup:emulators:firestore && \
    firebase setup:emulators:storage && \
    firebase setup:emulators:ui

RUN mkdir -p /data/firebase-emulator/data

COPY <<-"EOF" /app/start-emulators.sh
#!/bin/sh
set -e

EMULATOR_DATA_DIR="/data/firebase-emulator/data"

IMPORT_ARGS=""
if [ -d "$EMULATOR_DATA_DIR" ] && [ -n "$(ls -A "$EMULATOR_DATA_DIR")" ]; then
    echo "Importing existing emulator data from $EMULATOR_DATA_DIR"
    IMPORT_ARGS="--import=$EMULATOR_DATA_DIR"
fi

exec firebase -P algopro-app emulators:exec --ui $IMPORT_ARGS --export-on-exit=$EMULATOR_DATA_DIR "touch /app/started && sleep infinity"
EOF

RUN chmod +x /app/start-emulators.sh

ENTRYPOINT ["/app/start-emulators.sh"]
HEALTHCHECK CMD test -f /app/started
