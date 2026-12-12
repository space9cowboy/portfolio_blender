# Portfolio 3D

Portfolio sous forme de pièce 3D en vue isométrique (palette blanc / bois clair, néons la nuit).
Chaque objet de la pièce est cliquable et ouvre une section du portfolio.

Stack : Vite · React 19 · TypeScript (strict) · three.js · React Three Fiber · drei ·
@react-three/postprocessing · zustand · GSAP · i18next · ESLint · Prettier · pnpm ·
Playwright · Docker (Nginx) · GitHub Actions · Dokploy.

---

## Installation

Prérequis :

- **Node.js 26.15** (LTS) : la version exacte est dans [`.nvmrc`](.nvmrc) ; c'est aussi celle de
  la CI et de l'image Docker (`nvm use` ou `fnm use` la sélectionnent) ;
- **pnpm 11** : la version exacte est dans le champ `packageManager` de `package.json`.
  Node ≥ 25 n'embarque plus corepack, installez-le une fois :

  ```bash
  npm install --global corepack
  corepack enable pnpm
  ```

```bash
pnpm install
pnpm dev
```

Le site est servi sur http://localhost:5173.

## Commandes

| Commande                        | Rôle                                                           |
| ------------------------------- | -------------------------------------------------------------- |
| `pnpm dev`                      | Serveur de développement (rechargement à chaud)                |
| `pnpm build`                    | Vérification TypeScript puis build statique dans `dist/`       |
| `pnpm preview`                  | Sert `dist/` localement pour tester le build                   |
| `pnpm typecheck`                | Vérification TypeScript seule                                  |
| `pnpm lint`                     | ESLint (0 warning toléré)                                      |
| `pnpm format`                   | Formate tout le projet avec Prettier                           |
| `pnpm format:check`             | Vérifie le formatage (CI)                                      |
| `pnpm docker:up`                | Build l'image Docker et la lance sur http://localhost:8080     |
| `pnpm docker:down`              | Arrête le conteneur                                            |
| `pnpm test:e2e`                 | Tests Playwright (lance le serveur de dev tout seul)           |
| `pnpm test:e2e:ui`              | Tests Playwright en mode interactif                            |
| `pnpm test:e2e:docker`          | Build + lance l'image, exécute les tests contre elle, l'arrête |
| `pnpm test:e2e:update-ui`       | Régénère les captures de référence de l'interface              |
| `pnpm test:e2e:update-ui:linux` | Idem pour Linux, dans l'image Playwright de la CI (Docker)     |

## Structure

```
src/
├── config/
│   ├── objects.ts      ← registre des objets (nœud GLB, placeholder, caméra, section, interaction)
│   ├── scene.ts        ← dimensions de la pièce, cadrage, DPR, palette, ASSET_VERSION
│   └── lighting.ts     ← stratégie d'éclairage, presets jour / nuit, lampes, lightmaps
├── content/
│   ├── content.ts      ← ✏️ LE fichier à remplir (FR + EN)
│   ├── types.ts        ← types du contenu (Localized<T> impose chaque langue)
│   └── resolve.ts      ← { fr, en } → texte de la langue courante
├── scene/
│   ├── Experience.tsx  ← <Canvas> orthographique
│   ├── Room.tsx        ← instancie tous les objets du registre
│   ├── camera/         ← cadrage responsive + transitions GSAP
│   ├── lighting/       ← éclairage temps réel, fondu jour/nuit, lightmaps bakées
│   ├── models/         ← chargement GLB (Draco, KTX2, Meshopt) avec repli placeholder
│   ├── objects/        ← objet interactif générique, placeholders
│   └── effects/        ← contour au survol, bloom, tone mapping
├── store/useAppStore.ts← zustand : sélection, survol, thème, langue (persistés)
├── i18n/               ← i18next (chaînes UI issues de content.ts), détection de langue
├── testing/            ← sonde window.__PORTFOLIO_TEST__ (dev uniquement, pour les tests)
└── ui/                 ← overlay HTML : panneaux, sélecteur de langue, jour/nuit…
public/
├── models/             ← GLB exportés de Blender
└── textures/           ← lightmaps (jour / nuit)
e2e/                    ← tests Playwright (+ captures de référence de l'interface)
docker/
├── nginx.conf          ← Nginx du conteneur : cache, gzip, MIME, fallback SPA, /healthz
└── security-headers.conf ← CSP et en-têtes de sécurité
scripts/
├── test-e2e-docker.sh  ← pnpm test:e2e:docker
├── update-linux-snapshots.sh ← pnpm test:e2e:update-ui:linux
└── dokploy-deploy.sh   ← appel de l'API Dokploy (utilisé par la CI)
.github/
├── actions/            ← étapes communes (Node + pnpm, Playwright)
└── workflows/          ← ci.yml (qualité, tests, image), deploy.yml (Dokploy)
Dockerfile, docker-compose.yml, .dockerignore, .nvmrc, playwright.config.ts
```

Règle d'architecture : **aucun contenu dans les composants 3D**. Les textes viennent de
`content.ts`, la position / caméra / section de chaque objet de `objects.ts`.

## Remplir le contenu

Tout se passe dans [`src/content/content.ts`](src/content/content.ts) :

- infos perso (`profile`), compétences (`skills`), projets (`projects`), passions (`hobbies`),
  contact (`contact`), titres des sections, libellés de survol des objets, textes de l'interface ;
- chaque texte traduit s'écrit `{ fr: '…', en: '…' }` : **s'il manque une langue, le projet ne
  compile pas** ;
- les valeurs d'exemple commencent par `TODO` :

  ```bash
  grep -n TODO src/content/content.ts
  ```

- les images de projets vont dans `public/images/` et se référencent par `/images/nom.webp`.

Pour lier un objet à une autre section, modifiez son `interaction` dans
[`src/config/objects.ts`](src/config/objects.ts). Le champ `anchor` (ex. `'guitar'`) met en avant
l'élément de même `id` dans la section (utilisé pour les passions).

## Ajouter un GLB exporté de Blender

Tant qu'un GLB n'existe pas, chaque objet est remplacé par un cube placeholder. Dès qu'un fichier
apparaît dans `public/models/`, il est chargé automatiquement. En dev, la page se recharge aussi
quand vous réexportez par-dessus un fichier existant.

### Conventions Blender

| Règle                 | Détail                                                                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unités                | **1 unité = 1 mètre** (Scene Properties → Units : Metric, Unit Scale 1.0)                                                                                                       |
| Nœuds interactifs     | Nommés **`int_<id>`** : `int_room`, `int_rug`, `int_desk`, `int_chair`, `int_shelf`, `int_vinyl`, `int_whiteboard`, `int_posters`, `int_guitar`, `int_racket`, `int_basketball` |
| Hiérarchie            | Un objet composé de plusieurs meshes = un Empty `int_<id>` parent de ses meshes                                                                                                 |
| Décor non cliquable   | Sous `int_room` (murs, sol, fenêtre, lampes…)                                                                                                                                   |
| Transformations       | Appliquez rotation / échelle (Ctrl+A) ; la position monde est conservée par le code                                                                                             |
| Origine de la scène   | Centre du sol de la pièce en (0, 0, 0)                                                                                                                                          |
| Matériaux émissifs    | Préfixe **`emit_`** (ex. `emit_neon_pink`, `emit_screen`) : leur intensité suit le jour / nuit                                                                                  |
| Lightmaps (plus tard) | 2e UV map nommée `Lightmap` sur chaque mesh baké                                                                                                                                |

L'id doit exister dans `OBJECT_IDS` de `objects.ts` ; pour un nouvel objet, ajoutez-le là (le
compilateur vous indiquera ensuite tout ce qui manque : entrée du registre, libellé dans
`content.ts`…).

### Export

File → Export → glTF 2.0 :

- Format **glTF Binary (.glb)** ;
- Include → _Selected Objects_ ou _Visible Objects_ selon le besoin ;
- Transform → **+Y Up** (coché par défaut) ;
- Data → Mesh → **UVs** et **Normals** cochés ; Materials → Export ;
- Compression : décochée ici, on optimise ensuite.

Enregistrez dans `public/models/room.glb` (tous les nœuds dans un seul fichier, c'est la valeur
`ROOM_MODEL` du registre). Un objet peut aussi avoir son propre fichier : changez son champ
`model` dans `objects.ts`.

### Optimisation (recommandée)

Avec [glTF-Transform](https://gltf-transform.dev/) :

```bash
npx @gltf-transform/cli optimize export.glb public/models/room.glb \
  --flatten false --join false --instance false --palette false \
  --compress draco --texture-compress webp
```

**Gardez les quatre options à `false`** : par défaut, `optimize` fusionne les meshes et les
matériaux. Les nœuds `int_*` et les matériaux `emit_*` disparaîtraient, et les objets
redeviendraient des placeholders (un avertissement `[ModelNode]` dans la console les liste).

Pour des textures plus légères en mémoire GPU, remplacez `webp` par `ktx2` ; il faut d'abord
installer [KTX-Software](https://github.com/KhronosGroup/KTX-Software/releases), sans quoi la
commande échoue.

Le chargeur gère **Draco**, **Meshopt** et les textures **KTX2** ; les décodeurs WASM sont
fournis par three.js et embarqués par Vite dans `dist/assets/` (pas de CDN).

### Après avoir remplacé un GLB en production

Le Nginx du conteneur ([`docker/nginx.conf`](docker/nginx.conf)) met `/models` et `/textures`
en cache un an. Incrémentez `ASSET_VERSION` dans
[`src/config/scene.ts`](src/config/scene.ts) : les URLs changent (`room.glb?v=2`) et les
visiteurs téléchargent la nouvelle version.

## Jour / nuit et lightmaps

Le bouton soleil / lune bascule `theme` (`'day' | 'night'`, mémorisé dans `localStorage`).
Une valeur `nightBlend` (0 → 1) est animée et lue à chaque frame par tout ce qui dépend du thème :
lumières, matériaux `emit_*`, bloom, couleur de fond.

Aujourd'hui l'éclairage est **temps réel** (`LIGHTING_MODE = 'realtime'` dans
[`src/config/lighting.ts`](src/config/lighting.ts)). Pour passer aux **lightmaps bakées** :

1. Dans Blender, ajoutez une 2e UV map (`Lightmap`) dépliée sans chevauchement sur chaque mesh ;
2. Bakez deux atlas (Cycles → Bake → Diffuse, contributions Direct + Indirect, sans Color) :
   un avec l'éclairage de jour, un avec l'éclairage de nuit ;
3. Exportez-les dans `public/textures/lightmap_day.ktx2` et `lightmap_night.ktx2`
   (ou `.webp` / `.png` en adaptant `LIGHTMAPS`) ;
4. Passez `LIGHTING_MODE` à `'baked'`.

Le code applique alors les deux textures sur l'UV2 (attribut `uv1` de three.js) de chaque mesh et
les fond selon `nightBlend` (patch de shader dans `src/scene/lighting/baked/lightmapBlend.ts`).
L'UI et la transition ne changent pas.

## Cadrage et responsive

La caméra est orthographique (vraie isométrie, pas d'orbite). Le zoom est recalculé à chaque
redimensionnement en projetant la boîte englobante de la pièce sur l'écran, pour qu'elle tienne
entièrement de 375 px à 2560 px de large et quel que soit le ratio. Constantes à régler dans
[`src/config/scene.ts`](src/config/scene.ts) :

- `ISO_DIRECTION` : angle de vue d'ensemble ;
- `FRAMING` : marge, espace réservé à l'UI en haut / en bas, bornes du zoom ;
- `LAYOUT` : largeur du panneau et point de rupture mobile (panneaux plein écran en dessous) ;
- `RENDER.maxDpr` : plafond du devicePixelRatio ;
- dans `objects.ts`, `camera.frame` (taille en mètres de la zone cadrée) et `camera.direction`
  de chaque objet.

## Image Docker

Le site est livré sous forme d'image Docker ([`Dockerfile`](Dockerfile), multi-stage) :

1. **build** : `node:26.15.0-alpine`, pnpm via corepack, `pnpm install --frozen-lockfile`,
   `pnpm build`, puis pré-compression gzip des fichiers de `dist/` ;
2. **runtime** : `nginxinc/nginx-unprivileged:alpine-slim`, utilisateur non root (uid 101),
   qui sert uniquement `dist/` sur le port **8080**.

Taille de l'image : **≈ 37 Mo** (≈ 11 Mo compressée), dont ≈ 3,3 Mo pour le site.

```bash
pnpm docker:up      # build + lancement, attend que le healthcheck soit vert
open http://localhost:8080
curl http://localhost:8080/healthz   # → ok
pnpm docker:down
```

Le port local se change avec `PORT=9000 pnpm docker:up` (ou `PORT` dans `.env`, cf.
[`.env.example`](.env.example)). Sans pnpm : `docker build -t portfolio-3d .` puis
`docker run --rm -p 8080:8080 portfolio-3d`.

Ce que fait le Nginx du conteneur ([`docker/nginx.conf`](docker/nginx.conf)) :

| Chemin                             | Cache-Control                         |
| ---------------------------------- | ------------------------------------- |
| `/assets/*` (JS, CSS, WASM hashés) | `public, max-age=31536000, immutable` |
| `/models/*`, `/textures/*`         | `public, max-age=31536000, immutable` |
| `index.html` et routes SPA         | `no-cache`                            |
| images, polices, favicon           | 7 jours                               |
| `/healthz` (répond `ok`, code 200) | `no-store`                            |

- **Compression : gzip uniquement.** Le module brotli n'existe pas dans l'image Nginx officielle
  (il faudrait le compiler). Les fichiers sont pré-compressés au build (`gzip_static`) ; si vous
  voulez du brotli, activez le middleware `compress` de Traefik côté Dokploy.
- Types MIME ajoutés : `.glb` (`model/gltf-binary`), `.gltf`, `.ktx2` (`image/ktx2`) ; `.wasm`
  est déjà connu de Nginx.
- Fallback SPA : toute route inconnue sert `index.html`, mais un fichier absent de `/assets`,
  `/models` ou `/textures` renvoie bien une 404.
- En-têtes de sécurité ([`docker/security-headers.conf`](docker/security-headers.conf)) :
  Content-Security-Policy (tout vient du site lui-même ; `wasm-unsafe-eval` et `blob:` pour les
  décodeurs Draco / KTX2), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`,
  `Permissions-Policy`, `Cross-Origin-Opener-Policy`. Si vous ajoutez une ressource externe
  (police, analytics, iframe…), il faut l'autoriser dans la CSP.
- Pas de TLS : le HTTPS et le domaine sont gérés par Traefik (Dokploy). HSTS se configure aussi
  côté Traefik.
- `HEALTHCHECK` du Dockerfile : `wget` sur `/healthz` toutes les 30 s (toutes les 2 s au
  démarrage).

## Tests end-to-end (Playwright)

```bash
pnpm exec playwright install chromium   # une fois
pnpm test:e2e                           # lance le serveur de dev tout seul
pnpm test:e2e:ui                        # mode interactif
pnpm test:e2e:docker                    # build + lance l'image, teste, l'arrête
BASE_URL=https://portfolio.example.com pnpm test:e2e --grep @smoke   # un site déployé
```

Deux projets : **desktop-chromium** (1440×900) et **mobile-chromium** (Pixel 7). Traces et
captures sont gardées en cas d'échec ; le rapport HTML s'ouvre avec
`pnpm exec playwright show-report`.

- **Cible** : par défaut le serveur Vite (http://localhost:5173) ; avec `BASE_URL`, un serveur
  déjà démarré (image Docker, staging, production) et aucun serveur n'est lancé.
- **Pas de clic au pixel dans le WebGL** : chaque objet de `objects.ts` a un bouton dans une
  navigation HTML ([`SectionNav`](src/ui/SectionNav.tsx)), invisible tant qu'elle n'a pas le
  focus (Tab depuis le haut de page), qui appelle exactement la même action que le clic 3D. Elle
  sert aux utilisateurs clavier / lecteurs d'écran et aux tests.
- **Sélecteurs stables** : `data-testid` sur la navigation (`object-nav-<id>`), le panneau
  (`content-panel`, avec `data-object-id` et `data-section`), `panel-back`, `theme-toggle`,
  `language-fr` / `language-en`.
- **Sonde de test** : en dev uniquement, `window.__PORTFOLIO_TEST__` expose l'objet sélectionné,
  la caméra, et un raycast identique à celui de R3F. Elle permet de vérifier le zoom caméra et
  le vrai clic 3D sur chaque objet. Elle n'est pas dans le build de production (la CI le
  vérifie) : contre l'image Docker, ces tests-là sont ignorés.
- **Ce qui est testé** : chargement sans erreur console (seul l'avertissement
  `THREE.Clock: This module has been deprecated`, émis par une dépendance, est toléré) ; pour
  chaque objet : bonne section, fermeture par Retour, Échap et clic dans le vide ; jour/nuit et
  FR/EN persistés après rechargement ; détection de la langue du navigateur ; panneau plein
  écran sur mobile ; navigation clavier (Tab, Entrée, Échap, retour du focus) ; `/healthz`
  contre l'image ou un site déployé.
- **Captures de référence** ([`e2e/ui.visual.spec.ts`](e2e/ui.visual.spec.ts)) : l'interface
  HTML seule, canvas masqué (la 3D n'est pas comparée au pixel). Le rendu des polices dépend
  du système : les captures sont par plateforme, `-darwin` pour macOS et `-linux` pour l'image
  `mcr.microsoft.com/playwright:v<version>-noble`, dans laquelle tourne le job e2e de la CI. Le
  test est ignoré là où il n'y a pas de capture, et le job docker l'exclut (`--grep-invert
@visual`) : le runner n'a pas les polices de l'image. Après une modification voulue de
  l'interface ou de `content.ts` : `pnpm test:e2e:update-ui` (macOS) et
  `pnpm test:e2e:update-ui:linux` (Docker). En changeant de version de Playwright, mettre à jour
  le tag de l'image dans `ci.yml` puis régénérer les captures Linux.
- Les tests tournent avec `prefers-reduced-motion: reduce` (transitions instantanées) et le
  nouveau mode headless de Chromium (`channel: 'chromium'`).
- **Sans GPU** (CI, conteneurs, et visiteurs dont le GPU est sur liste noire), le WebGL est rendu
  par le processeur (SwiftShader, llvmpipe). La scène le détecte
  ([`softwareRenderer.ts`](src/scene/effects/softwareRenderer.ts)) et coupe le bloom et le MSAA
  (`RENDER.software` dans `scene.ts`) : sinon une image coûte ≈ 100 ms en 1440×900 et les tests
  dépassent leur timeout. Sous Linux, Playwright lance Chromium avec SwiftShader explicite
  (`--use-angle=swiftshader`), sans quoi il émet « GPU stall due to ReadPixels » sur toute page
  WebGL. En CI, `globalTimeout` (12 min) arrête Playwright avant le timeout du job, pour que le
  rapport soit publié.

## Intégration continue (GitHub Actions)

[`.github/workflows/ci.yml`](.github/workflows/ci.yml), sur chaque pull request vers `main` /
`develop` et chaque push sur ces branches (un nouveau push annule le run précédent) :

| Job       | Étapes                                                                                                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `quality` | `pnpm lint`, `format:check`, `typecheck`, `build` ; vérifie que le Node du Dockerfile = `.nvmrc` et que la sonde de test n'est pas dans `dist/`             |
| `e2e`     | Playwright contre le serveur de dev (navigateur en cache) ; rapport en artifact si échec                                                                    |
| `docker`  | build de l'image (cache buildx GitHub Actions), conteneur en lecture seule, `/healthz`, Playwright contre l'image via `BASE_URL` ; rapport et logs si échec |

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) se déclenche quand la CI a
**réussi** sur un **push** :

- `main` → environnement GitHub **production** ;
- `develop` → environnement GitHub **staging** (ignoré, sans échec, s'il n'est pas configuré).

Étapes : appel de l'API Dokploy (`POST /api/application.deploy`, en-tête `x-api-key`), suivi du
déploiement jusqu'à la fin du build ([`scripts/dokploy-deploy.sh`](scripts/dokploy-deploy.sh)),
attente de `/healthz` sur l'URL du site, puis smoke test Playwright (`@smoke`) sur cette URL.

Les actions sont figées par SHA de commit (version en commentaire), les permissions limitées à
`contents: read`, et Node / pnpm viennent de `.nvmrc` / `packageManager`.

### Secrets et variables GitHub à créer

Dans **Settings → Environments**, créez l'environnement `production` (et `staging` si vous
utilisez la branche `develop`) :

| Nom                      | Type     | Où                              | Valeur                                                    |
| ------------------------ | -------- | ------------------------------- | --------------------------------------------------------- |
| `DOKPLOY_URL`            | secret   | dépôt (ou chaque environnement) | URL du panneau Dokploy, ex. `https://dokploy.example.com` |
| `DOKPLOY_API_KEY`        | secret   | dépôt (ou chaque environnement) | clé API Dokploy (voir plus bas)                           |
| `DOKPLOY_APPLICATION_ID` | secret   | chaque environnement            | identifiant de l'application Dokploy de cet environnement |
| `SITE_URL`               | variable | chaque environnement            | URL publique, ex. `https://portfolio.example.com`         |

Les secrets de dépôt se créent dans **Settings → Secrets and variables → Actions** ; un secret
d'environnement du même nom les remplace pour cet environnement. Conseil : dans l'environnement
`production`, limitez les branches autorisées à `main` (**Deployment branches**).

Aucun secret n'est versionné : [`.env.example`](.env.example) ne contient que des exemples.

## Déployer avec Dokploy

Dokploy construit l'image à partir du `Dockerfile` du dépôt et la publie derrière Traefik
(domaine + HTTPS). C'est la CI qui déclenche chaque déploiement, une fois les tests passés.

### 1. Connecter GitHub (une fois)

Dans Dokploy, menu **Git** → source **Github** → `Create Github App` (nom unique, ex.
`dokploy-portfolio`), puis `Install` → choisissez ce dépôt → `Install & Authorize`.

### 2. Créer l'application de production

1. **Projects** → créez (ou ouvrez) un projet → **Create Service → Application**, nommée par
   exemple `portfolio`.
2. Onglet **General**, section **Provider** : `Github`, le dépôt, la branche **`main`**, Build
   Path `/`. Enregistrez.
3. Section **Build Type** : **Dockerfile**, avec :
   - Dockerfile Path : `Dockerfile`
   - Docker Context Path : `.`
   - Docker Build Stage : laisser vide (dernière étape, `runtime`).
4. **Désactivez l'auto-deploy** : interrupteur **Auto Deploy** de l'onglet General sur off.
   Sinon Dokploy déploierait chaque push sans attendre la CI. Le déploiement passe alors
   uniquement par la CI (ou par le bouton **Deploy** de Dokploy).
5. Onglet **Domains** → **Add Domain** :
   - Host : `portfolio.example.com` (enregistrement DNS A/AAAA vers le VPS au préalable) ;
   - Path : `/` ;
   - **Container Port : `8080`** ;
   - HTTPS : activé, Certificate Provider : **Let's Encrypt**.
6. **Healthcheck** : le `HEALTHCHECK` du Dockerfile (`/healthz`) est pris en compte par Docker
   sans rien configurer. Pour le définir côté Dokploy (onglet **Advanced → Swarm Settings →
   Health Check**), la doc Dokploy ne donne pas d'exemple ; au format de l'API Docker (durées
   en nanosecondes), ce serait :

   ```json
   {
     "Test": ["CMD", "wget", "-q", "--spider", "http://127.0.0.1:8080/healthz"],
     "Interval": 30000000000,
     "Timeout": 3000000000,
     "StartPeriod": 20000000000,
     "Retries": 3
   }
   ```

7. Cliquez sur **Deploy** une première fois et vérifiez `https://portfolio.example.com/healthz`.

### 3. Clé API et identifiant de l'application

- **Clé API** : **Settings → Profile → API/CLI Keys → Generate New Key**. Un compte non admin
  doit d'abord recevoir le droit de générer des clés. Copiez-la dans le secret
  `DOKPLOY_API_KEY`.
- **applicationId** : le moyen documenté par Dokploy est l'API :

  ```bash
  curl -s "$DOKPLOY_URL/api/project.all" -H "x-api-key: $DOKPLOY_API_KEY" \
    | jq '.[].environments[].applications[] | {name, applicationId}'
  ```

  (Il apparaît aussi dans l'URL de la page de l'application dans Dokploy, mais ce n'est pas
  documenté.) Copiez-le dans le secret `DOKPLOY_APPLICATION_ID` de l'environnement
  `production`.

Pour tester l'appel à la main (mêmes variables, voir l'en-tête du script) :

```bash
DOKPLOY_URL=… DOKPLOY_API_KEY=… DOKPLOY_APPLICATION_ID=… bash scripts/dokploy-deploy.sh
```

### 4. Staging (optionnel)

Même procédure avec une seconde application, par exemple `portfolio-staging` : branche
**`develop`**, domaine `staging.portfolio.example.com`, auto-deploy désactivé. Dans GitHub,
créez l'environnement `staging` avec son `DOKPLOY_APPLICATION_ID` et sa variable `SITE_URL`.
Chaque push sur `develop` qui passe la CI est alors déployé et testé en staging. Tant que cet
environnement n'est pas configuré, le workflow ignore simplement `develop`.

### Après un déploiement

- Les visiteurs reçoivent le nouvel `index.html` immédiatement (`no-cache`) ; les anciens
  assets hashés restent valides en cache.
- Après avoir remplacé un GLB ou une texture, incrémentez `ASSET_VERSION`
  (voir [plus haut](#après-avoir-remplacé-un-glb-en-production)).
