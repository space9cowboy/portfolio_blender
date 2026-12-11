import type { Vec3 } from './scene'

/**
 * Stratégie d'éclairage.
 * - 'realtime' : lumières three.js (placeholder actuel).
 * - 'baked'    : lightmaps jour / nuit bakées dans Blender, appliquées sur l'UV2
 *                (attribut `uv1` côté three.js) et fondues l'une dans l'autre.
 * Le basculement jour/nuit, la transition et l'UI ne changent pas d'une stratégie à l'autre :
 * seules les composantes de src/scene/lighting/ diffèrent.
 */
export type LightingMode = 'realtime' | 'baked'
export const LIGHTING_MODE: LightingMode = 'realtime'

export type Theme = 'day' | 'night'
export const THEMES = ['day', 'night'] as const satisfies readonly Theme[]

/** Valeurs interpolées entre jour (blend = 0) et nuit (blend = 1). */
export interface LightingPreset {
  background: string
  ambient: { color: string; intensity: number }
  hemisphere: { sky: string; ground: string; intensity: number }
  sun: { color: string; intensity: number; position: Vec3 }
  /** Lampes ponctuelles (lampe de bureau, néons…) : intensité multipliée par lampIntensity. */
  lampIntensity: number
  /** Multiplicateur de l'intensité émissive des matériaux « néon » / écran. */
  emissiveIntensity: number
  bloom: { intensity: number }
}

export const LIGHTING_PRESETS: Record<Theme, LightingPreset> = {
  day: {
    background: '#efe6d8',
    ambient: { color: '#fff6ea', intensity: 0.6 },
    hemisphere: { sky: '#fff8ef', ground: '#c9a77c', intensity: 0.6 },
    sun: { color: '#ffe2b8', intensity: 2.6, position: [4, 7, 5] },
    lampIntensity: 0,
    emissiveIntensity: 0.4,
    bloom: { intensity: 0.15 },
  },
  night: {
    background: '#141626',
    ambient: { color: '#5a63a8', intensity: 0.18 },
    hemisphere: { sky: '#2a2f5a', ground: '#1a1420', intensity: 0.25 },
    sun: { color: '#8fa4ff', intensity: 0.25, position: [4, 7, 5] },
    lampIntensity: 1,
    emissiveIntensity: 3.5,
    bloom: { intensity: 1.4 },
  },
}

/** Sources lumineuses de nuit (temps réel). Positions en mètres. */
export interface LampConfig {
  id: string
  position: Vec3
  color: string
  /** Intensité à pleine nuit (candela). */
  intensity: number
  distance: number
}

export const NIGHT_LAMPS: readonly LampConfig[] = [
  { id: 'desk-lamp', position: [-1.3, 1.45, -1.9], color: '#ffb46b', intensity: 6, distance: 4 },
  { id: 'neon-pink', position: [0.4, 2.2, -2.2], color: '#ff4fa3', intensity: 4, distance: 4.5 },
  { id: 'neon-cyan', position: [-2.2, 2.0, 0.6], color: '#3ee6ff', intensity: 3, distance: 4 },
]

/**
 * Lightmaps bakées (utilisées seulement si LIGHTING_MODE === 'baked').
 * Un atlas jour + un atlas nuit, bakés sur le même UV2 de tous les objets.
 * Les fichiers vont dans public/textures/ (KTX2 recommandé, PNG/WebP accepté).
 */
export const LIGHTMAPS = {
  day: '/textures/lightmap_day.ktx2',
  night: '/textures/lightmap_night.ktx2',
  intensity: 1,
} as const

/** Convention Blender : les matériaux dont le nom commence par ce préfixe suivent le jour / nuit. */
export const EMISSIVE_MATERIAL_PREFIX = 'emit_'
