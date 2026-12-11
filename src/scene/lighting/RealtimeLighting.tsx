import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  Color,
  type AmbientLight,
  type DirectionalLight,
  type HemisphereLight,
  type PointLight,
} from 'three'
import { LIGHTING_PRESETS, NIGHT_LAMPS } from '../../config/lighting'
import { ROOM } from '../../config/scene'
import { lerp, nightBlend } from './nightBlend'

const { day, night } = LIGHTING_PRESETS
const SHADOW_EXTENT = Math.max(ROOM.width, ROOM.depth)

/**
 * Éclairage temps réel (placeholder) : ambiance + soleil chaud le jour,
 * lampes ponctuelles la nuit. Toutes les lumières restent montées (intensité 0 si éteintes)
 * pour éviter de recompiler les shaders pendant la transition.
 */
export function RealtimeLighting() {
  const ambient = useRef<AmbientLight>(null)
  const hemisphere = useRef<HemisphereLight>(null)
  const sun = useRef<DirectionalLight>(null)
  const lamps = useRef<(PointLight | null)[]>([])

  const colors = useMemo(
    () => ({
      ambient: [new Color(day.ambient.color), new Color(night.ambient.color)] as const,
      sky: [new Color(day.hemisphere.sky), new Color(night.hemisphere.sky)] as const,
      ground: [new Color(day.hemisphere.ground), new Color(night.hemisphere.ground)] as const,
      sun: [new Color(day.sun.color), new Color(night.sun.color)] as const,
    }),
    [],
  )

  useFrame(() => {
    const t = nightBlend.value
    if (ambient.current) {
      ambient.current.intensity = lerp(day.ambient.intensity, night.ambient.intensity, t)
      ambient.current.color.lerpColors(colors.ambient[0], colors.ambient[1], t)
    }
    if (hemisphere.current) {
      hemisphere.current.intensity = lerp(day.hemisphere.intensity, night.hemisphere.intensity, t)
      hemisphere.current.color.lerpColors(colors.sky[0], colors.sky[1], t)
      hemisphere.current.groundColor.lerpColors(colors.ground[0], colors.ground[1], t)
    }
    if (sun.current) {
      sun.current.intensity = lerp(day.sun.intensity, night.sun.intensity, t)
      sun.current.color.lerpColors(colors.sun[0], colors.sun[1], t)
    }
    const lampFactor = lerp(day.lampIntensity, night.lampIntensity, t)
    NIGHT_LAMPS.forEach((lamp, index) => {
      const light = lamps.current[index]
      if (light) light.intensity = lamp.intensity * lampFactor
    })
  })

  return (
    <>
      <ambientLight ref={ambient} />
      <hemisphereLight ref={hemisphere} />
      <directionalLight
        ref={sun}
        position={day.sun.position}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-SHADOW_EXTENT}
        shadow-camera-right={SHADOW_EXTENT}
        shadow-camera-top={SHADOW_EXTENT}
        shadow-camera-bottom={-SHADOW_EXTENT}
        shadow-camera-near={0.5}
        shadow-camera-far={25}
      />
      {NIGHT_LAMPS.map((lamp, index) => (
        <pointLight
          key={lamp.id}
          ref={(light) => {
            lamps.current[index] = light
          }}
          position={lamp.position}
          color={lamp.color}
          intensity={0}
          distance={lamp.distance}
          decay={2}
        />
      ))}
    </>
  )
}
