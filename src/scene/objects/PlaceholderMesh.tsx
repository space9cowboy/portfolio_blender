import { useMemo } from 'react'
import { MeshStandardMaterial } from 'three'
import type { PrimitivePlaceholder } from '../../config/objects'
import { rememberBaseEmissive, useEmissiveBlend } from '../lighting/useEmissiveBlend'

interface Props {
  name: string
  placeholder: PrimitivePlaceholder
}

/** Forme simple (boîte / sphère) nommée comme le futur nœud du GLB. */
export function PlaceholderMesh({ name, placeholder }: Props) {
  const { shape, position, size, rotationY = 0, color, emissive } = placeholder

  const material = useMemo(() => {
    const result = new MeshStandardMaterial({ color, roughness: 0.75 })
    if (emissive) {
      result.emissive.set(emissive)
      result.emissiveIntensity = 1
      rememberBaseEmissive(result)
    }
    return result
  }, [color, emissive])
  const emissiveMaterials = useMemo(() => (emissive ? [material] : []), [emissive, material])
  useEmissiveBlend(emissiveMaterials)

  return (
    <mesh
      name={name}
      position={position}
      rotation-y={rotationY}
      material={material}
      castShadow
      receiveShadow
    >
      {shape === 'sphere' ? (
        <sphereGeometry args={[size[0] / 2, 32, 16]} />
      ) : (
        <boxGeometry args={size} />
      )}
    </mesh>
  )
}
