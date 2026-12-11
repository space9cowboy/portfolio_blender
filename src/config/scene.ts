/**
 * Constantes globales de la scène : dimensions de la pièce, cadrage caméra,
 * rendu, palette. Toutes les valeurs « à régler à l'œil » sont ici.
 * Unités : 1 unité = 1 mètre.
 */

export type Vec3 = readonly [x: number, y: number, z: number]

/** Pièce placeholder (et boîte englobante utilisée pour le cadrage). */
export const ROOM = {
  width: 5, // axe X
  depth: 5, // axe Z
  height: 2.8, // axe Y
  wallThickness: 0.12,
  floorThickness: 0.1,
} as const

/** Direction caméra → pièce en vue d'ensemble. (1, 1, 1) = isométrie « vraie ». */
export const ISO_DIRECTION: Vec3 = [1, 0.85, 1]

/** Distance caméra (orthographique : n'affecte que le clipping near/far). */
export const CAMERA_DISTANCE = 20
export const CAMERA_NEAR = 0.1
export const CAMERA_FAR = 60

/**
 * Cadrage responsive. Le zoom (pixels par mètre) est recalculé à chaque
 * redimensionnement pour que la pièce entière tienne dans la zone utile.
 */
export const FRAMING = {
  /** Marge autour de la pièce, en fraction de la zone utile. */
  margin: 0.06,
  /** Espace réservé en haut pour l'en-tête UI (px). */
  insetTopPx: 72,
  /** Espace réservé en bas pour l'indice de survol (px). */
  insetBottomPx: 56,
  /** Bornes de sécurité du zoom (px / mètre). */
  minZoom: 20,
  maxZoom: 600,
} as const

/** Transitions caméra (secondes). */
export const CAMERA_TRANSITION = {
  duration: 1.2,
  ease: 'power3.inOut',
} as const

/** Transition jour ↔ nuit (secondes). */
export const THEME_TRANSITION = {
  duration: 1.5,
  ease: 'power2.inOut',
} as const

/** Rendu : plafond du devicePixelRatio (perf mobile / écrans 3x). */
export const RENDER = {
  minDpr: 1,
  maxDpr: 2,
  /** Échantillons MSAA du post-processing (0 = désactivé, plus rapide sur mobile). */
  msaaSamples: 4,
  /**
   * Rendu WebGL logiciel (sans GPU, cf. effects/softwareRenderer.ts) : le bloom et le MSAA y
   * font tomber la scène à ~10 images/s en 1440×900. On les coupe ; le contour reste.
   */
  software: { bloom: false, msaaSamples: 0 },
} as const

/** Mise en page UI partagée entre CSS et calcul caméra. */
export const LAYOUT = {
  /** En dessous de cette largeur, les panneaux passent en plein écran. */
  mobileBreakpointPx: 768,
  /** Largeur du panneau de contenu sur desktop. */
  panelWidthPx: 460,
  /** Largeur max du panneau sur desktop, en fraction de la fenêtre. */
  panelMaxViewportRatio: 0.45,
} as const

/** Largeur effective du panneau (px) pour une largeur de fenêtre donnée. */
export function panelWidthFor(viewportWidth: number): number {
  if (viewportWidth < LAYOUT.mobileBreakpointPx) return viewportWidth
  return Math.min(LAYOUT.panelWidthPx, viewportWidth * LAYOUT.panelMaxViewportRatio)
}

/** Incrémentez quand vous remplacez un GLB / une texture (casse le cache long Nginx). */
export const ASSET_VERSION = '1'

/** Palette blanc / bois clair + néons. */
export const PALETTE = {
  wall: '#f4f1ec',
  floor: '#d9bf9a',
  wood: '#c9a77c',
  woodLight: '#e3cba8',
  white: '#fbfaf7',
  fabric: '#b9b2a7',
  dark: '#2b2a28',
  neonPink: '#ff4fa3',
  neonCyan: '#3ee6ff',
  outline: '#ffffff',
} as const
