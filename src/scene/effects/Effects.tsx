import { useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Outline, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode, type BloomEffect } from 'postprocessing'
import { useMemo, useRef } from 'react'
import { LIGHTING_PRESETS } from '../../config/lighting'
import { PALETTE, RENDER } from '../../config/scene'
import { lerp, nightBlend } from '../lighting/nightBlend'
import { isSoftwareRenderer } from './softwareRenderer'

/**
 * Post-processing : contour au survol (objets enveloppés par <Select>), bloom des néons
 * (plus fort la nuit), tone mapping Neutral (Khronos, respecte la palette claire) (le composer rend en HDR dans des render targets,
 * le tone mapping du renderer ne s'applique donc pas : on le fait ici, en dernier).
 * Sans GPU (rendu logiciel), ni bloom ni MSAA : voir RENDER.software.
 */
export function Effects() {
  const bloom = useRef<BloomEffect>(null)
  const gl = useThree((state) => state.gl)
  const software = useMemo(() => isSoftwareRenderer(gl), [gl])
  const withBloom = !software || RENDER.software.bloom

  useFrame(() => {
    if (!bloom.current) return
    bloom.current.intensity = lerp(
      LIGHTING_PRESETS.day.bloom.intensity,
      LIGHTING_PRESETS.night.bloom.intensity,
      nightBlend.value,
    )
  })

  return (
    <EffectComposer
      multisampling={software ? RENDER.software.msaaSamples : RENDER.msaaSamples}
      autoClear={false}
    >
      <Outline
        blur
        edgeStrength={4}
        visibleEdgeColor={PALETTE.outline}
        hiddenEdgeColor={PALETTE.outline}
        xRay={false}
      />
      {withBloom && (
        <Bloom ref={bloom} mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} />
      )}
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    </EffectComposer>
  )
}
