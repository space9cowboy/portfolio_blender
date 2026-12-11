#!/usr/bin/env bash
# Déploie le build statique (dist/) sur le VPS via rsync + SSH.
#
#   pnpm deploy:vps               # build + envoi
#   pnpm deploy:vps --dry-run     # montre ce qui serait envoyé / supprimé, sans rien modifier
#   pnpm deploy:vps --skip-build  # envoie le dist/ existant
#
# Configuration : variables DEPLOY_* dans .env (voir .env.example) ou dans l'environnement.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${DEPLOY_ENV_FILE:-$ROOT/.env}"
DIST="$ROOT/dist"
DRY_RUN=0
SKIP_BUILD=0

for arg in "$@"; do
  case "$arg" in
    --dry-run | -n) DRY_RUN=1 ;;
    --skip-build) SKIP_BUILD=1 ;;
    -h | --help)
      sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *)
      echo "Option inconnue : $arg (voir --help)" >&2
      exit 1
      ;;
  esac
done

# Lecture de .env sans l'exécuter : seules les lignes DEPLOY_X=valeur sont prises en compte,
# et une variable déjà définie dans l'environnement est prioritaire.
if [[ -f "$ENV_FILE" ]]; then
  while IFS= read -r line || [[ -n "$line" ]]; do
    if [[ "$line" =~ ^[[:space:]]*(DEPLOY_[A-Z_]+)=(.*)$ ]]; then
      key="${BASH_REMATCH[1]}"
      value="${BASH_REMATCH[2]}"
      value="${value%\"}"
      value="${value#\"}"
      value="${value%\'}"
      value="${value#\'}"
      if [[ -z "${!key:-}" ]]; then
        export "$key=$value"
      fi
    fi
  done <"$ENV_FILE"
fi

missing=0
for var in DEPLOY_HOST DEPLOY_USER DEPLOY_PATH; do
  if [[ -z "${!var:-}" ]]; then
    echo "Variable manquante : $var (copiez .env.example en .env)" >&2
    missing=1
  fi
done
[[ "$missing" -eq 0 ]] || exit 1

DEPLOY_PORT="${DEPLOY_PORT:-22}"
DEPLOY_PATH="${DEPLOY_PATH%/}"
TARGET="$DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PATH/"

SSH_CMD="ssh -p $DEPLOY_PORT"
if [[ -n "${DEPLOY_SSH_KEY:-}" ]]; then
  SSH_CMD="$SSH_CMD -i $DEPLOY_SSH_KEY"
fi

if [[ "$SKIP_BUILD" -eq 0 ]]; then
  echo "→ Build de production"
  (cd "$ROOT" && pnpm build)
fi

if [[ ! -f "$DIST/index.html" ]]; then
  echo "dist/index.html introuvable : lancez pnpm build." >&2
  exit 1
fi

RSYNC_FLAGS=(-rlptz --human-readable --itemize-changes)
if [[ "$DRY_RUN" -eq 1 ]]; then
  RSYNC_FLAGS+=(--dry-run)
  echo "(simulation : rien ne sera modifié sur le serveur)"
fi

# Ordre choisi pour ne jamais servir un index.html pointant vers des fichiers absents :
# 1. nouveaux assets (sans index.html), 2. index.html, 3. suppression des anciens fichiers.
echo "→ Envoi des assets vers $TARGET"
rsync "${RSYNC_FLAGS[@]}" -e "$SSH_CMD" --exclude index.html "$DIST/" "$TARGET"

echo "→ Envoi de index.html"
rsync "${RSYNC_FLAGS[@]}" -e "$SSH_CMD" "$DIST/index.html" "$TARGET"

echo "→ Nettoyage des fichiers obsolètes"
rsync "${RSYNC_FLAGS[@]}" -e "$SSH_CMD" --delete "$DIST/" "$TARGET"

echo "✓ Déploiement terminé"
