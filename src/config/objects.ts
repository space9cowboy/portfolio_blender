import { PALETTE, type Vec3 } from './scene'

/**
 * Registre des objets de la pièce.
 * C'est la seule source de vérité qui relie : nœud du GLB ↔ placeholder ↔ caméra ↔ section.
 * Aucun texte ici : les libellés viennent de src/content/content.ts.
 */

export const OBJECT_IDS = [
  'room',
  'rug',
  'desk',
  'chair',
  'shelf',
  'vinyl',
  'whiteboard',
  'posters',
  'guitar',
  'racket',
  'basketball',
] as const
export type ObjectId = (typeof OBJECT_IDS)[number]

export const SECTION_IDS = ['about', 'skills', 'projects', 'hobbies', 'contact'] as const
export type SectionId = (typeof SECTION_IDS)[number]

/** Convention Blender : les nœuds interactifs s'appellent int_<id>. */
export type NodeName<Id extends ObjectId = ObjectId> = `int_${Id}`
export const nodeNameOf = <Id extends ObjectId>(id: Id): NodeName<Id> => `int_${id}`

/** GLB unique de la pièce (tous les nœuds int_* dedans). Un objet peut pointer vers son propre GLB. */
export const ROOM_MODEL = '/models/room.glb'

export type Interaction =
  /** Ouvre un panneau de contenu ; `anchor` met en avant un élément de la section (ex. un hobby). */
  | { type: 'panel'; section: SectionId; anchor?: string }
  /** Décor : ni survol ni clic. */
  | { type: 'none' }

export interface CameraView {
  /** Point visé (m). */
  target: Vec3
  /** Direction caméra → cible. Défaut : ISO_DIRECTION. */
  direction?: Vec3
  /** Taille (m) de la zone à cadrer autour de la cible, dans la plus petite dimension disponible. */
  frame: number
}

export type Placeholder = { shape: 'room' } | PrimitivePlaceholder

export interface PrimitivePlaceholder {
  shape: 'box' | 'sphere'
  /** Centre de la boîte (m). */
  position: Vec3
  /** Dimensions (m). Pour une sphère, size[0] = diamètre. */
  size: Vec3
  rotationY?: number
  color: string
  /** Couleur émissive (néon / écran) : son intensité suit le mode jour / nuit. */
  emissive?: string
}

export interface ObjectConfig<Id extends ObjectId = ObjectId> {
  id: Id
  /** Nom du nœud dans le GLB (convention int_<id>). */
  node: NodeName<Id>
  /** GLB à charger ; null = placeholder uniquement. */
  model: string | null
  /** Forme affichée tant que le GLB (ou son nœud) n'existe pas. 'room' = sol + murs. */
  placeholder: Placeholder
  /** Point de vue au clic. null = pas de zoom. */
  camera: CameraView | null
  interaction: Interaction
}

type Registry = { readonly [Id in ObjectId]: ObjectConfig<Id> }

export const OBJECTS: Registry = {
  room: {
    id: 'room',
    node: 'int_room',
    model: ROOM_MODEL,
    placeholder: { shape: 'room' }, // sol + murs : voir src/scene/objects/RoomPlaceholder.tsx
    camera: null,
    interaction: { type: 'none' },
  },
  rug: {
    id: 'rug',
    node: 'int_rug',
    model: ROOM_MODEL,
    placeholder: {
      shape: 'box',
      position: [0.3, 0.01, 0.3],
      size: [2.2, 0.02, 1.6],
      color: PALETTE.fabric,
    },
    camera: null,
    interaction: { type: 'none' },
  },
  desk: {
    id: 'desk',
    node: 'int_desk',
    model: ROOM_MODEL,
    placeholder: {
      shape: 'box',
      position: [-1.0, 0.375, -2.05],
      size: [1.6, 0.75, 0.7],
      color: PALETTE.wood,
    },
    camera: { target: [-1.0, 0.9, -2.0], frame: 2.4 },
    interaction: { type: 'panel', section: 'projects' },
  },
  chair: {
    id: 'chair',
    node: 'int_chair',
    model: ROOM_MODEL,
    placeholder: {
      shape: 'box',
      position: [-1.0, 0.5, -1.25],
      size: [0.55, 1.0, 0.55],
      color: PALETTE.dark,
    },
    camera: { target: [-1.0, 0.6, -1.3], frame: 1.8 },
    interaction: { type: 'panel', section: 'about' },
  },
  shelf: {
    id: 'shelf',
    node: 'int_shelf',
    model: ROOM_MODEL,
    placeholder: {
      shape: 'box',
      position: [-2.25, 0.95, -0.7],
      size: [0.35, 1.9, 1.0],
      color: PALETTE.woodLight,
    },
    camera: { target: [-2.2, 1.0, -0.7], direction: [1, 0.45, 0.35], frame: 2.3 },
    interaction: { type: 'panel', section: 'skills' },
  },
  vinyl: {
    id: 'vinyl',
    node: 'int_vinyl',
    model: ROOM_MODEL,
    placeholder: {
      shape: 'box',
      position: [-2.2, 0.325, 1.0],
      size: [0.45, 0.65, 1.1],
      color: PALETTE.white,
    },
    camera: { target: [-2.1, 0.5, 1.0], direction: [1, 0.6, 0.4], frame: 1.8 },
    interaction: { type: 'panel', section: 'hobbies', anchor: 'music' },
  },
  whiteboard: {
    id: 'whiteboard',
    node: 'int_whiteboard',
    model: ROOM_MODEL,
    placeholder: {
      shape: 'box',
      position: [1.1, 1.5, -2.41],
      size: [1.4, 0.9, 0.04],
      color: PALETTE.white,
    },
    camera: { target: [1.1, 1.5, -2.4], direction: [0.25, 0.15, 1], frame: 1.8 },
    interaction: { type: 'panel', section: 'contact' },
  },
  posters: {
    id: 'posters',
    node: 'int_posters',
    model: ROOM_MODEL,
    placeholder: {
      shape: 'box',
      position: [-2.42, 1.75, 1.0],
      size: [0.03, 0.8, 1.1],
      color: PALETTE.white,
      emissive: PALETTE.neonPink,
    },
    camera: { target: [-2.4, 1.75, 1.0], direction: [1, 0.15, 0.25], frame: 1.8 },
    interaction: { type: 'panel', section: 'about' },
  },
  guitar: {
    id: 'guitar',
    node: 'int_guitar',
    model: ROOM_MODEL,
    placeholder: {
      shape: 'box',
      position: [2.05, 0.55, -2.2],
      size: [0.38, 1.1, 0.12],
      rotationY: -0.3,
      color: PALETTE.wood,
    },
    camera: { target: [2.0, 0.6, -2.2], frame: 1.6 },
    interaction: { type: 'panel', section: 'hobbies', anchor: 'guitar' },
  },
  racket: {
    id: 'racket',
    node: 'int_racket',
    model: ROOM_MODEL,
    placeholder: {
      shape: 'box',
      position: [2.3, 0.35, -1.5],
      size: [0.04, 0.68, 0.28],
      color: PALETTE.neonCyan,
    },
    camera: { target: [2.2, 0.4, -1.5], frame: 1.2 },
    interaction: { type: 'panel', section: 'hobbies', anchor: 'tennis' },
  },
  basketball: {
    id: 'basketball',
    node: 'int_basketball',
    model: ROOM_MODEL,
    placeholder: {
      shape: 'sphere',
      position: [1.6, 0.12, 0.9],
      size: [0.24, 0.24, 0.24],
      color: '#d9772b',
    },
    camera: { target: [1.6, 0.15, 0.9], frame: 1.0 },
    interaction: { type: 'panel', section: 'hobbies', anchor: 'basketball' },
  },
}

export const OBJECT_LIST: readonly ObjectConfig[] = OBJECT_IDS.map((id) => OBJECTS[id])

export const isInteractive = (config: ObjectConfig): boolean => config.interaction.type !== 'none'
