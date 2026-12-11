import { useMemo } from 'react'
import { MeshStandardMaterial } from 'three'
import { PALETTE, ROOM } from '../../config/scene'
import { rememberBaseEmissive, useEmissiveBlend } from '../lighting/useEmissiveBlend'

const { width, depth, height, wallThickness: t, floorThickness } = ROOM

function neonMaterial(color: string) {
  const material = new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1 })
  rememberBaseEmissive(material)
  return material
}

/** Pièce placeholder : sol + mur du fond + mur de gauche (coupe isométrique) + 2 néons. */
export function RoomPlaceholder({ name }: { name: string }) {
  const materials = useMemo(
    () => ({
      floor: new MeshStandardMaterial({ color: PALETTE.floor, roughness: 0.8 }),
      wall: new MeshStandardMaterial({ color: PALETTE.wall, roughness: 0.95 }),
      neonPink: neonMaterial(PALETTE.neonPink),
      neonCyan: neonMaterial(PALETTE.neonCyan),
    }),
    [],
  )
  const neons = useMemo(() => [materials.neonPink, materials.neonCyan], [materials])
  useEmissiveBlend(neons)

  return (
    <group name={name}>
      {/* Sol */}
      <mesh
        position={[-t / 2, -floorThickness / 2, -t / 2]}
        material={materials.floor}
        receiveShadow
      >
        <boxGeometry args={[width + t, floorThickness, depth + t]} />
      </mesh>
      {/* Mur du fond (z négatif) */}
      <mesh
        position={[-t / 2, height / 2, -depth / 2 - t / 2]}
        material={materials.wall}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[width + t, height, t]} />
      </mesh>
      {/* Mur de gauche (x négatif) */}
      <mesh
        position={[-width / 2 - t / 2, height / 2, 0]}
        material={materials.wall}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[t, height, depth]} />
      </mesh>
      {/* Néons */}
      <mesh position={[0.4, 2.35, -depth / 2 + 0.02]} material={materials.neonPink}>
        <boxGeometry args={[1.6, 0.04, 0.04]} />
      </mesh>
      <mesh position={[-width / 2 + 0.02, 2.35, 0.2]} material={materials.neonCyan}>
        <boxGeometry args={[0.04, 0.04, 1.8]} />
      </mesh>
    </group>
  )
}
