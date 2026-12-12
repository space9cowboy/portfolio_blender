import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Box3, Raycaster, Vector2, Vector3, type Object3D } from 'three'
import { OBJECT_LIST, isInteractive, nodeNameOf, type ObjectId } from '../config/objects'
import { useAppStore } from '../store/useAppStore'
import type { CameraSnapshot, PortfolioTestApi, ScreenPoint } from './types'

const INTERACTIVE_IDS: readonly ObjectId[] = OBJECT_LIST.filter(isInteractive).map(({ id }) => id)

/**
 * Sonde de test (montée dans le <Canvas> en développement uniquement, cf. Experience.tsx) :
 * publie l'état de la scène sur window.__PORTFOLIO_TEST__ pour les tests Playwright.
 */
export function TestProbe() {
  const camera = useThree((state) => state.camera)
  const scene = useThree((state) => state.scene)
  const canvas = useThree((state) => state.gl.domElement)
  const setFrameloop = useThree((state) => state.setFrameloop)
  const onFrame = useRef<(() => void) | null>(null)

  useEffect(() => {
    const snapshot: CameraSnapshot = { position: [0, 0, 0], zoom: 0, still: false }
    let frames = 0
    const raycaster = new Raycaster()

    const findNode = (id: ObjectId): Object3D | undefined => scene.getObjectByName(nodeNameOf(id))

    const api: PortfolioTestApi = {
      get selectedId() {
        return useAppStore.getState().selectedId
      },
      get hoveredId() {
        return useAppStore.getState().hoveredId
      },
      get theme() {
        return useAppStore.getState().theme
      },
      get language() {
        return useAppStore.getState().language
      },
      get frames() {
        return frames
      },
      get camera() {
        return snapshot
      },
      project(id) {
        const node = findNode(id)
        if (!node) return null
        const center = new Box3().setFromObject(node).getCenter(new Vector3()).project(camera)
        if (Math.abs(center.x) > 1 || Math.abs(center.y) > 1) return null
        const rect = canvas.getBoundingClientRect()
        return {
          x: rect.left + ((center.x + 1) / 2) * rect.width,
          y: rect.top + ((1 - center.y) / 2) * rect.height,
        }
      },
      pick({ x, y }: ScreenPoint) {
        const rect = canvas.getBoundingClientRect()
        const pointer = new Vector2(
          ((x - rect.left) / rect.width) * 2 - 1,
          -((y - rect.top) / rect.height) * 2 + 1,
        )
        raycaster.setFromCamera(pointer, camera)
        let best: { id: ObjectId; distance: number } | null = null
        for (const id of INTERACTIVE_IDS) {
          const node = findNode(id)
          const hit = node ? raycaster.intersectObject(node, true)[0] : undefined
          if (hit && (!best || hit.distance < best.distance)) best = { id, distance: hit.distance }
        }
        return best?.id ?? null
      },
      pauseRendering() {
        setFrameloop('never')
      },
    }

    // Mise à jour de l'instantané caméra à chaque frame (lu par les tests via le getter).
    const update = () => {
      frames += 1
      const { x, y, z } = camera.position
      const zoom = camera.zoom
      const [px, py, pz] = snapshot.position
      snapshot.still =
        Math.abs(x - px) < 1e-4 &&
        Math.abs(y - py) < 1e-4 &&
        Math.abs(z - pz) < 1e-4 &&
        Math.abs(zoom - snapshot.zoom) < 1e-3
      snapshot.position = [x, y, z]
      snapshot.zoom = zoom
    }
    onFrame.current = update
    window.__PORTFOLIO_TEST__ = api
    return () => {
      onFrame.current = null
      delete window.__PORTFOLIO_TEST__
    }
  }, [camera, scene, canvas, setFrameloop])

  // Priorité par défaut (une priorité > 0 couperait le rendu automatique de R3F) : la sonde est
  // montée après CameraRig, elle lit donc la pose de la frame courante.
  useFrame(() => {
    onFrame.current?.()
  })

  return null
}
