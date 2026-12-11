import { useThree } from '@react-three/fiber'
import { use, useEffect } from 'react'
import type { Object3D, Texture } from 'three'
import { LIGHTING_MODE, LIGHTMAPS } from '../../../config/lighting'
import { isAssetAvailable } from '../../models/assets'
import { loadTexture } from '../../models/loaders'
import { forEachMesh } from '../../models/meshes'
import { applyLightmapBlend, prepareLightmap } from './lightmapBlend'

const NO_LIGHTMAPS: Promise<null> = Promise.resolve(null)
let lightmapsPromise: Promise<{ day: Texture; night: Texture } | null> | null = null

const bakedEnabled = (): boolean =>
  LIGHTING_MODE === 'baked' && isAssetAvailable(LIGHTMAPS.day) && isAssetAvailable(LIGHTMAPS.night)

/**
 * Applique les lightmaps jour / nuit à tous les meshes de `object` qui possèdent un UV2.
 * Suspend le temps du chargement des textures. Sans effet en mode 'realtime'.
 */
export function useBakedLightmaps(object: Object3D | null): void {
  const gl = useThree((state) => state.gl)

  if (bakedEnabled()) {
    lightmapsPromise ??= Promise.all([
      loadTexture(LIGHTMAPS.day, gl),
      loadTexture(LIGHTMAPS.night, gl),
    ]).then(([day, night]) => ({ day: prepareLightmap(day), night: prepareLightmap(night) }))
  }
  const lightmaps = use(lightmapsPromise ?? NO_LIGHTMAPS)

  useEffect(() => {
    if (!lightmaps || !object) return
    forEachMesh(object, (mesh, materials) => {
      if (!mesh.geometry.hasAttribute('uv1')) return
      for (const material of materials) {
        applyLightmapBlend(material, lightmaps.day, lightmaps.night, LIGHTMAPS.intensity)
      }
      mesh.castShadow = false
      mesh.receiveShadow = false
    })
  }, [lightmaps, object])
}
