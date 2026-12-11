import { useFrame } from '@react-three/fiber'
import type { MeshStandardMaterial } from 'three'
import { LIGHTING_PRESETS } from '../../config/lighting'
import { lerp, nightBlend } from './nightBlend'

const BASE_KEY = 'baseEmissiveIntensity'

/** Mémorise l'intensité émissive d'origine (celle exportée de Blender) avant modulation. */
export function rememberBaseEmissive(material: MeshStandardMaterial): void {
  if (typeof material.userData[BASE_KEY] !== 'number') {
    material.userData[BASE_KEY] = material.emissiveIntensity
  }
}

/**
 * Module l'intensité émissive (néons, écran…) selon le jour / nuit.
 * Les valeurs > 1 la nuit déclenchent le bloom.
 */
export function useEmissiveBlend(materials: readonly MeshStandardMaterial[]): void {
  useFrame(() => {
    if (materials.length === 0) return
    const factor = lerp(
      LIGHTING_PRESETS.day.emissiveIntensity,
      LIGHTING_PRESETS.night.emissiveIntensity,
      nightBlend.value,
    )
    applyEmissiveFactor(materials, factor)
  })
}

function applyEmissiveFactor(materials: readonly MeshStandardMaterial[], factor: number): void {
  for (const material of materials) {
    const base = material.userData[BASE_KEY] as number | undefined
    material.emissiveIntensity = (base ?? 1) * factor
  }
}
