import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color } from 'three'
import { LIGHTING_PRESETS } from '../../config/lighting'
import { nightBlend } from './nightBlend'

/** Couleur de fond interpolée jour / nuit. */
export function SceneBackground() {
  const ref = useRef<Color>(null)
  const colors = useMemo(
    () => ({
      day: new Color(LIGHTING_PRESETS.day.background),
      night: new Color(LIGHTING_PRESETS.night.background),
    }),
    [],
  )

  useFrame(() => {
    ref.current?.lerpColors(colors.day, colors.night, nightBlend.value)
  })

  return <color ref={ref} attach="background" args={[LIGHTING_PRESETS.day.background]} />
}
