import { Mesh, type BufferGeometry, type Material, type Object3D } from 'three'

export type AnyMesh = Mesh<BufferGeometry, Material | Material[]>

/** Parcourt les meshes d'un objet en exposant leurs matériaux sous forme de tableau. */
export function forEachMesh(
  root: Object3D,
  callback: (mesh: AnyMesh, materials: readonly Material[]) => void,
): void {
  root.traverse((child) => {
    if (!(child instanceof Mesh)) return
    const mesh = child as AnyMesh
    callback(mesh, Array.isArray(mesh.material) ? mesh.material : [mesh.material])
  })
}
