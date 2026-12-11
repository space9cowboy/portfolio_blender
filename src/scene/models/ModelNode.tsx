import { useLoader, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, type ReactNode } from 'react'
import { MeshStandardMaterial, type Object3D } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { EMISSIVE_MATERIAL_PREFIX, LIGHTING_MODE } from '../../config/lighting'
import { ErrorBoundary } from '../../lib/ErrorBoundary'
import { useBakedLightmaps } from '../lighting/baked/useBakedLightmaps'
import { rememberBaseEmissive, useEmissiveBlend } from '../lighting/useEmissiveBlend'
import { isAssetAvailable, versioned } from './assets'
import { configureGltfLoader } from './loaders'
import { forEachMesh } from './meshes'

interface ModelNodeProps {
  /** GLB à charger (chemin dans public/). null = toujours le fallback. */
  url: string | null
  /** Nom du nœud à extraire du GLB (convention int_<id>). */
  node: string
  /** Rendu si le GLB n'existe pas, charge, est invalide ou ne contient pas le nœud. */
  fallback: ReactNode
}

/**
 * Charge le nœud `node` d'un GLB exporté de Blender, ou affiche `fallback` (placeholder).
 * Le nœud garde la transformation monde qu'il avait dans Blender.
 */
export function ModelNode({ url, node, fallback }: ModelNodeProps) {
  if (!url || !isAssetAvailable(url)) return fallback
  return (
    <ErrorBoundary fallback={fallback} label={`GLB ${url}`}>
      <Suspense fallback={fallback}>
        <GltfNode url={url} node={node} fallback={fallback} />
      </Suspense>
    </ErrorBoundary>
  )
}

interface ExtractedNode {
  object: Object3D
  emissiveMaterials: MeshStandardMaterial[]
}

function extractNode(scene: Object3D, name: string): ExtractedNode | null {
  const source = scene.getObjectByName(name)
  if (!source) return null

  scene.updateMatrixWorld(true)
  const object = source.clone(true)
  // Conserve la position monde du nœud (même si son parent est un Empty / une collection).
  source.matrixWorld.decompose(object.position, object.quaternion, object.scale)

  const emissiveMaterials = new Set<MeshStandardMaterial>()
  forEachMesh(object, (mesh, materials) => {
    mesh.castShadow = LIGHTING_MODE === 'realtime'
    mesh.receiveShadow = LIGHTING_MODE === 'realtime'
    for (const material of materials) {
      if (
        material instanceof MeshStandardMaterial &&
        material.name.startsWith(EMISSIVE_MATERIAL_PREFIX)
      ) {
        rememberBaseEmissive(material)
        emissiveMaterials.add(material)
      }
    }
  })
  return { object, emissiveMaterials: [...emissiveMaterials] }
}

function GltfNode({ url, node, fallback }: Required<ModelNodeProps> & { url: string }) {
  const gl = useThree((state) => state.gl)
  const gltf = useLoader(GLTFLoader, versioned(url), (loader) => {
    configureGltfLoader(loader, gl)
  })
  const extracted = useMemo(() => extractNode(gltf.scene, node), [gltf, node])

  useEmissiveBlend(extracted?.emissiveMaterials ?? EMPTY)
  useBakedLightmaps(extracted?.object ?? null)

  useEffect(() => {
    if (!extracted && import.meta.env.DEV) {
      console.warn(`[ModelNode] Nœud « ${node} » absent de ${url} : placeholder affiché.`)
    }
  }, [extracted, node, url])

  if (!extracted) return fallback
  return <primitive object={extracted.object} />
}

const EMPTY: readonly MeshStandardMaterial[] = []
