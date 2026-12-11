import { ShaderChunk, type Material, type Texture } from 'three'

/**
 * Fondu entre deux lightmaps (jour / nuit) bakées sur le même UV2.
 *
 * Côté three.js, le 2e jeu d'UV d'un glTF (TEXCOORD_1, « UVMap.001 » dans Blender) devient
 * l'attribut `uv1` ; on le cible avec `texture.channel = 1`.
 * On patche le shader pour remplacer l'échantillonnage de `lightMap` par
 * mix(lightMapDay, lightMapNight, blend). Fonctionne avec MeshStandardMaterial,
 * MeshPhysicalMaterial, MeshLambertMaterial, MeshPhongMaterial et MeshBasicMaterial.
 */

const SAMPLE_LINE = 'vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );'
const BLENDED_LINE =
  'vec4 lightMapTexel = mix( texture2D( lightMap, vLightMapUv ), texture2D( lightMapNight, vLightMapUv ), lightMapBlend );'

/** Uniform partagé par tous les matériaux : une seule écriture par frame. */
export const lightmapBlendUniform = { value: 0 }

type LightmappedMaterial = Material & { lightMap: Texture | null; lightMapIntensity: number }

const supportsLightMap = (material: Material): material is LightmappedMaterial =>
  'lightMap' in material

export function prepareLightmap(texture: Texture): Texture {
  texture.channel = 1 // UV2 (attribut uv1)
  texture.flipY = false // convention glTF
  texture.needsUpdate = true
  return texture
}

export function applyLightmapBlend(
  material: Material,
  day: Texture,
  night: Texture,
  intensity: number,
): boolean {
  if (!supportsLightMap(material)) return false

  material.lightMap = day
  material.lightMapIntensity = intensity
  material.onBeforeCompile = (shader) => {
    shader.uniforms.lightMapNight = { value: night }
    shader.uniforms.lightMapBlend = lightmapBlendUniform
    const source = shader.fragmentShader
      .replace('#include <lights_fragment_maps>', ShaderChunk.lights_fragment_maps)
      .replace(
        'void main() {',
        'uniform sampler2D lightMapNight;\nuniform float lightMapBlend;\nvoid main() {',
      )
    if (!source.includes(SAMPLE_LINE)) {
      console.warn(
        `[lightmaps] Chunk lightmap introuvable pour ${material.type} : fondu désactivé.`,
      )
      return
    }
    shader.fragmentShader = source.replace(SAMPLE_LINE, BLENDED_LINE)
  }
  material.customProgramCacheKey = () => 'lightmap-day-night'
  material.needsUpdate = true
  return true
}
