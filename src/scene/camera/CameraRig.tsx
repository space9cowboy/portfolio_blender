import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useLayoutEffect, useRef } from 'react'
import { OrthographicCamera } from 'three'
import { OBJECTS, type ObjectId } from '../../config/objects'
import { CAMERA_TRANSITION } from '../../config/scene'
import { useAppStore } from '../../store/useAppStore'
import { focusPose, overviewPose, type CameraPose, type Viewport } from './framing'

/** Valeurs plates animées par GSAP. */
interface AnimatedPose {
  px: number
  py: number
  pz: number
  tx: number
  ty: number
  tz: number
  zoom: number
}

const flatten = ({ position, target, zoom }: CameraPose): AnimatedPose => ({
  px: position.x,
  py: position.y,
  pz: position.z,
  tx: target.x,
  ty: target.y,
  tz: target.z,
  zoom,
})

function poseFor(selectedId: ObjectId | null, viewport: Viewport): CameraPose {
  const view = selectedId ? OBJECTS[selectedId].camera : null
  return view ? focusPose(view, viewport) : overviewPose(viewport)
}

/**
 * Caméra isométrique fixe (pas d'orbite) :
 * - vue d'ensemble recadrée à chaque redimensionnement ;
 * - transition animée vers le point de vue de l'objet sélectionné, et retour.
 */
export function CameraRig() {
  const width = useThree((state) => state.size.width)
  const height = useThree((state) => state.size.height)
  const selectedId = useAppStore((state) => state.selectedId)

  const pose = useRef<AnimatedPose | null>(null)
  const previousSelection = useRef<ObjectId | null>(selectedId)

  useLayoutEffect(() => {
    const next = flatten(poseFor(selectedId, { width, height }))
    const selectionChanged = previousSelection.current !== selectedId
    previousSelection.current = selectedId

    if (!pose.current || !selectionChanged) {
      // Premier rendu ou simple redimensionnement : on se cale immédiatement.
      gsap.killTweensOf(pose.current ?? {})
      pose.current = next
      return
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const tween = gsap.to(pose.current, {
      ...next,
      duration: reducedMotion ? 0 : CAMERA_TRANSITION.duration,
      ease: CAMERA_TRANSITION.ease,
      overwrite: true,
    })
    return () => {
      tween.kill()
    }
  }, [selectedId, width, height])

  useFrame(({ camera }) => {
    const current = pose.current
    if (!current || !(camera instanceof OrthographicCamera)) return
    camera.position.set(current.px, current.py, current.pz)
    camera.lookAt(current.tx, current.ty, current.tz)
    if (camera.zoom !== current.zoom) {
      camera.zoom = current.zoom
      camera.updateProjectionMatrix()
    }
  })

  return null
}
