import { Canvas } from '@react-three/fiber'
import { lazy, Suspense } from 'react'
import { Selection } from '@react-three/postprocessing'
import { CAMERA_DISTANCE, CAMERA_FAR, CAMERA_NEAR, RENDER } from '../config/scene'
import { useAppStore } from '../store/useAppStore'
import { CameraRig } from './camera/CameraRig'
import { Effects } from './effects/Effects'
import { Lighting } from './lighting/Lighting'
import { LoadingTracker } from './LoadingTracker'
import { Room } from './Room'

/**
 * Sonde pour les tests end-to-end (window.__PORTFOLIO_TEST__), en développement uniquement :
 * en production, import.meta.env.DEV vaut false et le module n'est pas embarqué.
 */
const TestProbe = import.meta.env.DEV
  ? lazy(() => import('../testing/TestProbe').then((module) => ({ default: module.TestProbe })))
  : null

/** Canvas WebGL : caméra orthographique isométrique, pièce, éclairage, post-processing. */
export function Experience() {
  const clearSelection = useAppStore((state) => state.clearSelection)

  return (
    <Canvas
      orthographic
      // PCF (PCFSoftShadowMap a été retiré de three r18x).
      shadows="percentage"
      dpr={[RENDER.minDpr, RENDER.maxDpr]}
      // L'antialiasing est fait par le composer (MSAA), inutile sur le contexte.
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{
        position: [CAMERA_DISTANCE, CAMERA_DISTANCE, CAMERA_DISTANCE],
        zoom: 100,
        near: CAMERA_NEAR,
        far: CAMERA_FAR,
      }}
      // Clic dans le vide (ou sur un élément de décor) = retour à la vue d'ensemble.
      onPointerMissed={clearSelection}
    >
      <LoadingTracker />
      <CameraRig />
      <Lighting />
      <Selection>
        <Room />
        <Effects />
      </Selection>
      {TestProbe && (
        <Suspense fallback={null}>
          <TestProbe />
        </Suspense>
      )}
    </Canvas>
  )
}
