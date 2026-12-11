import publicAssets from 'virtual:public-assets'
import { ASSET_VERSION } from '../../config/scene'

const available = new Set(publicAssets)

/** Vrai si le fichier existe dans public/ (manifeste généré par Vite). */
export const isAssetAvailable = (path: string): boolean => available.has(path)

/** Ajoute ?v=ASSET_VERSION pour invalider le cache long de Nginx quand un asset change. */
export const versioned = (path: string): string => `${path}?v=${ASSET_VERSION}`
