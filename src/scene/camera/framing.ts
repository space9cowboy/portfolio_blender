import { Vector3 } from 'three'
import type { CameraView } from '../../config/objects'
import {
  CAMERA_DISTANCE,
  FRAMING,
  ISO_DIRECTION,
  LAYOUT,
  ROOM,
  panelWidthFor,
  type Vec3,
} from '../../config/scene'

/** État caméra cible : position, point visé, zoom (pixels par mètre, caméra orthographique). */
export interface CameraPose {
  position: Vector3
  target: Vector3
  zoom: number
}

export interface Viewport {
  width: number
  height: number
}

const WORLD_UP = new Vector3(0, 1, 0)

/** Repère écran d'une caméra qui regarde dans la direction -`direction`. */
function screenBasis(direction: Vec3) {
  const toCamera = new Vector3(...direction).normalize()
  const right = new Vector3().crossVectors(WORLD_UP, toCamera).normalize()
  const up = new Vector3().crossVectors(toCamera, right).normalize()
  return { toCamera, right, up }
}

const clampZoom = (zoom: number) => Math.min(FRAMING.maxZoom, Math.max(FRAMING.minZoom, zoom))

/** Coins de la boîte englobante de la pièce (murs et sol compris). */
function roomCorners(): Vector3[] {
  const t = ROOM.wallThickness
  const xs = [-ROOM.width / 2 - t, ROOM.width / 2]
  const ys = [-ROOM.floorThickness, ROOM.height]
  const zs = [-ROOM.depth / 2 - t, ROOM.depth / 2]
  return xs.flatMap((x) => ys.flatMap((y) => zs.map((z) => new Vector3(x, y, z))))
}

/**
 * Vue d'ensemble : la pièce entière tient dans la fenêtre, quel que soit son ratio.
 * On projette les coins de la pièce dans le repère écran pour connaître son emprise réelle.
 */
export function overviewPose(viewport: Viewport): CameraPose {
  const { toCamera, right, up } = screenBasis(ISO_DIRECTION)

  let minR = Infinity
  let maxR = -Infinity
  let minU = Infinity
  let maxU = -Infinity
  for (const corner of roomCorners()) {
    const r = corner.dot(right)
    const u = corner.dot(up)
    minR = Math.min(minR, r)
    maxR = Math.max(maxR, r)
    minU = Math.min(minU, u)
    maxU = Math.max(maxU, u)
  }

  const usableWidth = viewport.width * (1 - 2 * FRAMING.margin)
  const usableHeight =
    (viewport.height - FRAMING.insetTopPx - FRAMING.insetBottomPx) * (1 - 2 * FRAMING.margin)
  const zoom = clampZoom(Math.min(usableWidth / (maxR - minR), usableHeight / (maxU - minU)))

  // Centre de l'emprise, décalé pour compenser des marges UI haut / bas asymétriques.
  const insetShift = (FRAMING.insetTopPx - FRAMING.insetBottomPx) / 2 / zoom
  const target = new Vector3()
    .addScaledVector(right, (minR + maxR) / 2)
    .addScaledVector(up, (minU + maxU) / 2 + insetShift)

  return {
    target,
    position: target.clone().addScaledVector(toCamera, CAMERA_DISTANCE),
    zoom,
  }
}

/**
 * Vue rapprochée d'un objet. Sur desktop, le panneau occupe la droite de l'écran :
 * on décale la caméra pour centrer l'objet dans l'espace restant à gauche.
 */
export function focusPose(view: CameraView, viewport: Viewport): CameraPose {
  const { toCamera, right } = screenBasis(view.direction ?? ISO_DIRECTION)
  const isMobile = viewport.width < LAYOUT.mobileBreakpointPx
  const panelWidth = isMobile ? 0 : panelWidthFor(viewport.width)
  const visibleWidth = viewport.width - panelWidth

  const zoom = clampZoom(Math.min(visibleWidth, viewport.height) / view.frame)
  const target = new Vector3(...view.target).addScaledVector(right, panelWidth / 2 / zoom)

  return {
    target,
    position: target.clone().addScaledVector(toCamera, CAMERA_DISTANCE),
    zoom,
  }
}
