import type { WebGLRenderer } from 'three'

/**
 * Rendus WebGL logiciels (sans GPU) : SwiftShader (repli de Chrome quand le GPU est sur liste
 * noire, machines virtuelles, CI), llvmpipe / softpipe (Mesa), Microsoft Basic Render Driver.
 */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i

/** Nom du rendu WebGL (non masqué si le navigateur l'autorise, sinon la valeur générique). */
export function rendererName(renderer: WebGLRenderer): string {
  const gl = renderer.getContext()
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  return String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
}

/** true si le WebGL est rendu par le processeur : les effets plein écran y coûtent très cher. */
export function isSoftwareRenderer(renderer: WebGLRenderer): boolean {
  return SOFTWARE_RENDERER.test(rendererName(renderer))
}
