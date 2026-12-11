import { useFrame } from '@react-three/fiber'
import { nightBlend } from '../nightBlend'
import { lightmapBlendUniform } from './lightmapBlend'

/**
 * Éclairage « baked » : la lumière est dans les lightmaps (appliquées aux GLB par
 * useBakedLightmaps dans ModelNode). Ici on ne fait que piloter le fondu jour / nuit,
 * plus une ambiance faible pour les éléments non bakés (placeholders, objets dynamiques).
 */
export function BakedLighting() {
  useFrame(() => {
    lightmapBlendUniform.value = nightBlend.value
  })

  return <ambientLight intensity={0.15} />
}
