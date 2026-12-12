#!/usr/bin/env bash
# Régénère les captures -linux de e2e/ui.visual.spec.ts dans l'image Playwright du job e2e de
# la CI (mêmes polices, même Chromium). Les captures -darwin ne sont pas touchées.
#
#   pnpm test:e2e:update-ui:linux
#   pnpm test:e2e:update-ui:linux --project=mobile-chromium
#
# Les arguments sont transmis à « playwright test ». Prérequis : Docker et « pnpm install ».
# L'image est en x64, comme le runner GitHub (émulée sur Apple Silicon : un peu plus lent).
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

version=$(node -p "require('@playwright/test/package.json').version")
image="mcr.microsoft.com/playwright:v${version}-noble"
if ! grep -q "image: ${image}" .github/workflows/ci.yml; then
  echo "La CI n'utilise pas ${image} : mettre à jour .github/workflows/ci.yml (job e2e)." >&2
  exit 1
fi

echo "→ Captures de l'interface dans ${image}"
# node_modules sur un volume anonyme : les binaires de l'hôte (macOS) ne servent pas sous Linux.
docker run --rm --init --ipc=host --platform linux/amd64 \
  --volume "$PWD:/work" --volume /work/node_modules --workdir /work \
  --env CI=1 --env COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
  --env HOST_UID="$(id -u)" --env HOST_GID="$(id -g)" \
  "$image" bash -euo pipefail -c '
    rm -f /usr/local/bin/yarn /usr/local/bin/yarnpkg
    npm install --global --silent corepack
    corepack enable pnpm
    # Store hors de /work : sinon pnpm le crée dans le dépôt (.pnpm-store), car le volume
    # node_modules est sur un autre disque que /work.
    pnpm install --frozen-lockfile --store-dir /tmp/pnpm-store
    status=0
    pnpm exec playwright test --grep @visual --update-snapshots=all "$@" || status=$?
    # Sous Linux, les fichiers écrits par le conteneur appartiendraient à root.
    chown -R "$HOST_UID:$HOST_GID" e2e/ui.visual.spec.ts-snapshots test-results playwright-report 2>/dev/null || true
    exit "$status"
  ' _ "$@"

git status --short -- e2e/ui.visual.spec.ts-snapshots
