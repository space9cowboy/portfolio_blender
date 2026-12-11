/// <reference types="vite/client" />

declare module 'virtual:public-assets' {
  /** Chemins publics des fichiers de public/models et public/textures (ex. '/models/room.glb'). */
  const files: readonly string[]
  export default files
}
