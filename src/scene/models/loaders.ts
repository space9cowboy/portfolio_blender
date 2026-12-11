import { SRGBColorSpace, TextureLoader, type Texture, type WebGLRenderer } from 'three'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import type { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { versioned } from './assets'

/*
 * Chargeurs partagés (une seule instance de chaque : les décodeurs tournent dans des workers).
 * On utilise les loaders officiels de three via useLoader de R3F (équivalent de drei/useGLTF,
 * qui repose sur three-stdlib, plus ancien). Depuis r17x, DRACOLoader et KTX2Loader référencent
 * leurs décodeurs WASM via import.meta.url : Vite les émet dans dist/assets avec un hash,
 * auto-hébergés et alignés sur la version de three, sans configuration ni CDN.
 */

let dracoLoader: DRACOLoader | null = null
let ktx2Loader: KTX2Loader | null = null

export function getKTX2Loader(gl: WebGLRenderer): KTX2Loader {
  ktx2Loader ??= new KTX2Loader().detectSupport(gl)
  return ktx2Loader
}

/** À passer en 3e argument de useLoader(GLTFLoader, url, …). */
export function configureGltfLoader(loader: GLTFLoader, gl: WebGLRenderer): void {
  dracoLoader ??= new DRACOLoader()
  loader.setDRACOLoader(dracoLoader)
  loader.setKTX2Loader(getKTX2Loader(gl))
  loader.setMeshoptDecoder(MeshoptDecoder)
}

const textureCache = new Map<string, Promise<Texture>>()

/** Charge une texture (KTX2 ou image classique), mise en cache ; à utiliser avec React `use()`. */
export function loadTexture(path: string, gl: WebGLRenderer): Promise<Texture> {
  let promise = textureCache.get(path)
  if (!promise) {
    const url = versioned(path)
    promise = path.endsWith('.ktx2')
      ? getKTX2Loader(gl).loadAsync(url)
      : new TextureLoader().loadAsync(url).then((texture) => {
          texture.colorSpace = SRGBColorSpace
          return texture
        })
    textureCache.set(path, promise)
  }
  return promise
}
