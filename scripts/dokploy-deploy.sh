#!/usr/bin/env bash
# Déclenche le déploiement d'une application Dokploy et attend qu'il se termine.
#
# Variables d'environnement (jamais en argument : elles apparaîtraient dans les logs) :
#   DOKPLOY_URL             URL du panneau Dokploy, ex. https://dokploy.example.com
#   DOKPLOY_API_KEY         clé API (Dokploy → Settings → Profile → API/CLI Keys)
#   DOKPLOY_APPLICATION_ID  identifiant de l'application
#   DEPLOY_TITLE            (optionnel) titre du déploiement, visible dans Dokploy
#   DEPLOY_TIMEOUT          (optionnel) attente maximale en secondes, 900 par défaut
#   DEPLOY_POLL_INTERVAL    (optionnel) intervalle de suivi en secondes, 10 par défaut
#
# API : POST /api/application.deploy {"applicationId", "title"} avec l'en-tête x-api-key
# (https://docs.dokploy.com/docs/api/reference-application). Le build est mis en file d'attente
# côté Dokploy : on suit ensuite son statut avec GET /api/deployment.all?applicationId=…
# Le format de cette réponse n'est pas documenté : si on ne sait pas la lire, on s'arrête avec
# un avertissement et c'est l'attente de /healthz qui prend le relais.
set -euo pipefail

: "${DOKPLOY_URL:?DOKPLOY_URL manquant}"
: "${DOKPLOY_API_KEY:?DOKPLOY_API_KEY manquant}"
: "${DOKPLOY_APPLICATION_ID:?DOKPLOY_APPLICATION_ID manquant}"
DEPLOY_TITLE="${DEPLOY_TITLE:-Déploiement CI $(date -u +%Y-%m-%dT%H:%M:%SZ)}"
DEPLOY_TIMEOUT="${DEPLOY_TIMEOUT:-900}"
API="${DOKPLOY_URL%/}/api"

warn() { echo "::warning::$*"; }

api() {
  curl --fail-with-body --silent --show-error --max-time 30 \
    --header "x-api-key: ${DOKPLOY_API_KEY}" \
    --header 'accept: application/json' \
    "$@"
}

# Liste des déploiements, du plus récent au plus ancien (tableau JSON), ou rien si illisible.
list_deployments() {
  api --get "${API}/deployment.all" --data-urlencode "applicationId=${DOKPLOY_APPLICATION_ID}" \
    | jq -c 'if type == "array" then sort_by(.createdAt) | reverse else empty end' 2>/dev/null \
    || true
}

previous=$(list_deployments | jq -r '.[0].deploymentId // empty' 2>/dev/null || true)

echo "→ Déclenchement du déploiement « ${DEPLOY_TITLE} »"
body=$(jq -n --arg id "$DOKPLOY_APPLICATION_ID" --arg title "$DEPLOY_TITLE" \
  '{applicationId: $id, title: $title}')
if ! response=$(api --request POST "${API}/application.deploy" \
  --header 'Content-Type: application/json' \
  --data "$body"); then
  echo "::error::Dokploy a refusé la demande de déploiement : ${response:-pas de réponse}"
  exit 1
fi
echo "  demande acceptée par Dokploy"

echo "→ Suivi du déploiement (au plus ${DEPLOY_TIMEOUT} s)"
deadline=$((SECONDS + DEPLOY_TIMEOUT))
unreadable=0
while ((SECONDS < deadline)); do
  sleep "${DEPLOY_POLL_INTERVAL:-10}"
  deployments=$(list_deployments)
  if [[ -z "$deployments" ]]; then
    unreadable=$((unreadable + 1))
    if ((unreadable >= 3)); then
      warn "Réponse de deployment.all illisible : statut non suivi, on se fie à /healthz."
      exit 0
    fi
    continue
  fi
  unreadable=0
  # Le déploiement lancé ici (même titre), sinon le plus récent s'il est nouveau.
  current=$(jq -c --arg title "$DEPLOY_TITLE" --arg previous "$previous" '
    (map(select(.title == $title)) | first)
    // (first | select(.deploymentId != $previous))
    // empty' <<<"$deployments")
  if [[ -z "$current" ]]; then
    echo "  en file d'attente…"
    continue
  fi
  status=$(jq -r '.status // "inconnu"' <<<"$current")
  echo "  statut : ${status}"
  case "$status" in
    done) echo "✓ Déploiement terminé"; exit 0 ;;
    error | cancelled)
      echo "::error::Le déploiement Dokploy a échoué (statut ${status}) : voir ses logs dans Dokploy."
      exit 1
      ;;
  esac
done

echo "::error::Délai dépassé (${DEPLOY_TIMEOUT} s) en attendant la fin du déploiement Dokploy."
exit 1
