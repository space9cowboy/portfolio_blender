# Portfolio 3D

Portfolio sous forme de pièce 3D en vue isométrique (palette blanc / bois clair, néons la nuit).
Chaque objet de la pièce est cliquable et ouvre une section du portfolio.

Stack : Vite · React 19 · TypeScript (strict) · three.js · React Three Fiber · drei ·
@react-three/postprocessing · zustand · GSAP · i18next · ESLint · Prettier · pnpm.

---

## Installation

Prérequis : **Node.js ≥ 22.12** et **pnpm 11** (`corepack enable` active la version déclarée dans `package.json`).

```bash
pnpm install
pnpm dev
```

Le site est servi sur http://localhost:5173.

## Commandes

| Commande            | Rôle                                                        |
| ------------------- | ----------------------------------------------------------- |
| `pnpm dev`          | Serveur de développement (rechargement à chaud)             |
| `pnpm build`        | Vérification TypeScript puis build statique dans `dist/`    |
| `pnpm preview`      | Sert `dist/` localement pour tester le build                |
| `pnpm typecheck`    | Vérification TypeScript seule                               |
| `pnpm lint`         | ESLint (0 warning toléré)                                   |
| `pnpm format`       | Formate tout le projet avec Prettier                        |
| `pnpm format:check` | Vérifie le formatage (CI)                                   |
| `pnpm deploy:vps`   | Build + envoi sur le VPS (voir [Déploiement](#déploiement)) |

> `pnpm deploy` (sans `:vps`) est une commande interne de pnpm, d'où ce nom.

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
└── ui/                 ← overlay HTML : panneaux, sélecteur de langue, jour/nuit…
public/
├── models/             ← GLB exportés de Blender
└── textures/           ← lightmaps (jour / nuit)
deploy/
├── nginx.conf          ← exemple de configuration Nginx
└── deploy.sh           ← envoi rsync vers le VPS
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
apparaît dans `public/models/`, il est chargé automatiquement (en dev, la page se recharge).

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

Avec [glTF-Transform](https://gltf-transform.dev/) (la compression KTX2 nécessite
[KTX-Software](https://github.com/KhronosGroup/KTX-Software/releases)) :

```bash
npx @gltf-transform/cli optimize export.glb public/models/room.glb --compress draco --texture-compress ktx2
```

Le chargeur gère **Draco**, **Meshopt** et les textures **KTX2** ; les décodeurs WASM sont
fournis par three.js et embarqués par Vite dans `dist/assets/` (pas de CDN).

### Après avoir remplacé un GLB en production

Nginx met `/models` et `/textures` en cache un an. Incrémentez `ASSET_VERSION` dans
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

## Déploiement

### 1. Sur le VPS (une fois)

```bash
sudo apt install nginx libnginx-mod-http-brotli-filter libnginx-mod-http-brotli-static
sudo mkdir -p /var/www/portfolio && sudo chown deploy: /var/www/portfolio
sudo cp nginx.conf /etc/nginx/sites-available/portfolio.conf   # depuis deploy/nginx.conf, adapté
sudo ln -s /etc/nginx/sites-available/portfolio.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

Certificat HTTPS : voir l'en-tête de [`deploy/nginx.conf`](deploy/nginx.conf) (Certbot).
La config fournit gzip + brotli, un cache d'un an sur `/assets`, `/models` et `/textures`,
`index.html` jamais mis en cache et un fallback SPA.

### 2. En local

```bash
cp .env.example .env    # puis renseignez DEPLOY_HOST, DEPLOY_USER, DEPLOY_PATH…
pnpm deploy:vps --dry-run
pnpm deploy:vps
```

Le script build, puis envoie `dist/` par rsync/SSH en trois temps (assets, puis `index.html`,
puis suppression des fichiers obsolètes) pour ne jamais servir une page qui référence des fichiers
absents. `.env` est ignoré par Git : aucune donnée sensible n'est versionnée.
