import { existsSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Expose `virtual:public-assets` : la liste des fichiers présents dans public/models et
 * public/textures. Le code sait ainsi si un GLB / une lightmap existe sans requête réseau
 * (pas de 404 dans la console tant que les assets Blender ne sont pas exportés).
 * En dev, ajouter, remplacer (ré-export Blender) ou supprimer un fichier recharge la page.
 */
function publicAssetManifest(): Plugin {
  const virtualId = 'virtual:public-assets'
  const resolvedId = `\0${virtualId}`
  const publicDir = resolve(import.meta.dirname, 'public')
  const watchedDirs = ['models', 'textures'].map((dir) => join(publicDir, dir))

  const listFiles = (dir: string): string[] => {
    if (!existsSync(dir)) return []
    return readdirSync(dir).flatMap((name) => {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) return listFiles(path)
      return name.startsWith('.') ? [] : [`/${relative(publicDir, path).split(sep).join('/')}`]
    })
  }

  return {
    name: 'public-asset-manifest',
    resolveId(source) {
      return source === virtualId ? resolvedId : undefined
    },
    load(id) {
      if (id !== resolvedId) return undefined
      return `export default ${JSON.stringify(watchedDirs.flatMap(listFiles))}`
    },
    configureServer(server) {
      const onChange = (file: string) => {
        if (!watchedDirs.some((dir) => file.startsWith(dir))) return
        const graph = server.environments.client.moduleGraph
        const mod = graph.getModuleById(resolvedId)
        if (mod) graph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.add(watchedDirs)
      server.watcher.on('add', onChange)
      server.watcher.on('change', onChange)
      server.watcher.on('unlink', onChange)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), publicAssetManifest()],
  server: {
    // Rapports Playwright : leurs fichiers HTML rechargeaient la page ouverte à la fin des tests.
    watch: { ignored: ['**/playwright-report/**', '**/test-results/**', '**/blob-report/**'] },
  },
  build: {
    target: 'es2022',
    // three + R3F pèsent naturellement plus de 500 kB : on relève le seuil d'alerte.
    chunkSizeWarningLimit: 1600,
  },
})
