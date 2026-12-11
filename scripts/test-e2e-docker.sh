#!/usr/bin/env bash
# Build l'image de production, la lance, exécute les tests Playwright contre elle, puis l'arrête.
#
#   pnpm test:e2e:docker                          # tous les tests
#   pnpm test:e2e:docker --project=desktop-chromium --grep @smoke
#
# Les arguments sont transmis à « playwright test ». Port : PORT (8080 par défaut).
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

export PORT="${PORT:-8080}"
# Projet Compose dédié : n'interfère pas avec un « pnpm docker:up » déjà lancé.
COMPOSE=(docker compose --project-name portfolio-e2e)

cleanup() {
  "${COMPOSE[@]}" down --remove-orphans >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "→ Build et démarrage de l'image (http://localhost:${PORT})"
# --wait attend que le HEALTHCHECK du Dockerfile (/healthz) soit au vert.
"${COMPOSE[@]}" up --build --detach --wait --wait-timeout 120

echo "→ Tests Playwright contre l'image"
BASE_URL="http://localhost:${PORT}" pnpm exec playwright test "$@"
