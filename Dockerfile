# syntax=docker/dockerfile:1

# ---- entorno de desarrollo (lo usa .devcontainer) ----
FROM mcr.microsoft.com/devcontainers/go:1.27-bookworm AS dev
ARG PNPM_VERSION=12.30.1
ARG PLAYWRIGHT_VERSION=1.66.1
COPY --from=node:24-bookworm-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:24-bookworm-slim /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/npm
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
 && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx
ENV PLAYWRIGHT_BROWSERS_PATH=/opt/playwright
# El navegador de los e2e va en la imagen, con la misma versión que frontend/package.json.
RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
    --mount=type=cache,target=/var/lib/apt/lists,sharing=locked \
    --mount=type=cache,target=/root/.npm \
    npm install -g pnpm@${PNPM_VERSION} \
 && npx --yes playwright@${PLAYWRIGHT_VERSION} install --with-deps --only-shell chromium
RUN install -d -o vscode -g vscode /workspace/frontend/node_modules /caches /caches/pnpm /caches/gomod /caches/gobuild
ENV GOMODCACHE=/caches/gomod GOCACHE=/caches/gobuild pnpm_config_store_dir=/caches/pnpm

# ---- interfaz ----
FROM node:24-bookworm-slim AS interfaz
ARG PNPM_VERSION=12.30.1
WORKDIR /src
RUN --mount=type=cache,target=/root/.npm npm install -g pnpm@${PNPM_VERSION}
COPY frontend/package.json frontend/pnpm-lock.yaml frontend/pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm pnpm install --frozen-lockfile --store-dir /pnpm
COPY frontend ./
RUN pnpm build

# ---- servidor ----
FROM golang:1.27-bookworm AS servidor
WORKDIR /src
COPY backend/go.mod backend/go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod go mod download
COPY backend ./
RUN --mount=type=cache,target=/go/pkg/mod --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /piso88 ./cmd/piso88

# ---- imagen final ----
FROM gcr.io/distroless/static-debian12:nonroot AS final
COPY --from=servidor /piso88 /piso88
COPY --from=interfaz /src/dist /interfaz
ENV INTERFAZ=/interfaz
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=20s --start-interval=1s CMD ["/piso88", "salud"]
ENTRYPOINT ["/piso88"]
