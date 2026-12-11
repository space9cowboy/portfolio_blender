# syntax=docker/dockerfile:1
#
# Image de production du portfolio : build Vite, puis Nginx non root qui sert dist/ sur 8080.
#   docker build -t portfolio-3d .
#   docker run --rm -p 8080:8080 portfolio-3d
#
# NODE_VERSION doit rester identique à .nvmrc (vérifié par la CI).

ARG NODE_VERSION=26.15.0
ARG NGINX_VERSION=1.31.7

# ---------- Étape 1 : build ----------
FROM node:${NODE_VERSION}-alpine AS build

# Node ≥ 25 n'embarque plus corepack : on l'installe (version figée), puis corepack active la
# version de pnpm déclarée dans package.json (champ packageManager).
ARG COREPACK_VERSION=0.37.0
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    npm_config_update_notifier=false \
    PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH
RUN npm install --global --no-fund --no-audit "corepack@${COREPACK_VERSION}" \
    && corepack enable pnpm

WORKDIR /app

# Dépendances d'abord : cette couche reste en cache tant que le lockfile ne change pas.
COPY package.json pnpm-lock.yaml ./
RUN corepack install
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store \
    && pnpm install --frozen-lockfile

COPY . .
RUN pnpm build \
    # Pré-compression gzip (servie telle quelle par gzip_static, sans coût CPU à chaque requête).
    && find dist -type f -size +1k \
        \( -name '*.js' -o -name '*.css' -o -name '*.html' -o -name '*.svg' -o -name '*.json' \
           -o -name '*.wasm' -o -name '*.glb' -o -name '*.gltf' -o -name '*.bin' \) \
        -exec gzip -9 -k -n {} +

# ---------- Étape 2 : Nginx non root (variante « slim » : sans njs/geoip/xslt, inutiles ici) ----------
FROM nginxinc/nginx-unprivileged:${NGINX_VERSION}-alpine-slim AS runtime

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

# L'image tourne déjà en utilisateur « nginx » (uid 101) ; on le rend explicite.
USER 101
EXPOSE 8080

# start-interval : sondes rapprochées au démarrage (Docker ≥ 25), puis toutes les 30 s.
HEALTHCHECK --interval=30s --timeout=3s --start-period=20s --start-interval=2s --retries=3 \
    CMD wget -q --spider http://127.0.0.1:8080/healthz || exit 1
