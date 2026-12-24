# syntax=docker/dockerfile:1

# =============================================================================
# iVProg - Dockerfile multi-stage
#
#   dev   -> ambiente de desenvolvimento (webpack --watch + http-server)
#            usado pelo docker-compose.yml com o código montado em volume
#   build -> compila o projeto em modo produção (pasta /app/build)
#   prod  -> imagem final, apenas arquivos estáticos servidos pelo nginx
#
#   docker build --target prod -t ivprog .
# =============================================================================

ARG NODE_VERSION=18

# -----------------------------------------------------------------------------
# base: Node + dependências npm
# -----------------------------------------------------------------------------
FROM node:${NODE_VERSION}-bookworm AS base

WORKDIR /app
RUN chown node:node /app
USER node

COPY --chown=node:node package.json package-lock.json ./
RUN --mount=type=cache,target=/home/node/.npm,uid=1000,gid=1000 \
    npm ci --no-audit --no-fund

# -----------------------------------------------------------------------------
# dev: código entra via bind mount (docker-compose.yml)
# -----------------------------------------------------------------------------
FROM base AS dev
ENV NODE_ENV=development
EXPOSE 8080
CMD ["sh", "-c", "npx webpack --watch --mode=development & npx http-server ./build -p 8080 -c-1"]

# -----------------------------------------------------------------------------
# build: compila para produção
# -----------------------------------------------------------------------------
FROM base AS build
COPY --chown=node:node . .
RUN npx webpack --mode=production && rm -f build/js/*.map

# -----------------------------------------------------------------------------
# prod: somente os arquivos estáticos
# -----------------------------------------------------------------------------
FROM nginx:1.27-alpine AS prod

LABEL org.opencontainers.image.title="iVProg" \
      org.opencontainers.image.description="IMA para o ensino de programação" \
      org.opencontainers.image.vendor="LInE-IME/USP" \
      org.opencontainers.image.licenses="MIT"

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
