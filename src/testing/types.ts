import type { Theme } from '../config/lighting'
import type { ObjectId } from '../config/objects'
import type { Language } from '../i18n/languages'

/**
 * État exposé aux tests end-to-end sur `window.__PORTFOLIO_TEST__`.
 * Uniquement en développement (import.meta.env.DEV) : rien n'est embarqué dans le build de prod,
 * les tests qui en dépendent sont ignorés quand ils visent l'image Docker ou la production.
 */
export interface PortfolioTestApi {
  readonly selectedId: ObjectId | null
  readonly hoveredId: ObjectId | null
  readonly theme: Theme
  readonly language: Language
  /** Nombre de frames rendues depuis le montage du canvas. */
  readonly frames: number
  readonly camera: CameraSnapshot
  /** Centre de l'objet en pixels CSS (repère de la fenêtre), ou null s'il est hors champ. */
  project: (id: ObjectId) => ScreenPoint | null
  /**
   * Objet interactif que toucherait un clic à ce point (même règle que R3F : seuls les objets
   * avec des handlers comptent, le plus proche gagne), ou null pour un clic « dans le vide ».
   */
  pick: (point: ScreenPoint) => ObjectId | null
  /**
   * Arrête la boucle de rendu (frameloop « never ») : plus aucune frame WebGL n'est calculée.
   * Pour les captures de l'interface seule : sans GPU, le rendu continu de la scène masquée
   * sature le navigateur et la capture n'obtient pas d'image à jour.
   */
  pauseRendering: () => void
}

export interface CameraSnapshot {
  position: [number, number, number]
  /** Zoom de la caméra orthographique (pixels par mètre). */
  zoom: number
  /** true si la caméra n'a pas bougé depuis la frame précédente (transition terminée). */
  still: boolean
}

export interface ScreenPoint {
  x: number
  y: number
}

declare global {
  interface Window {
    __PORTFOLIO_TEST__?: PortfolioTestApi
  }
}
