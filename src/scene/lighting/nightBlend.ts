import { useAppStore } from '../../store/useAppStore'

/**
 * Valeur de transition jour → nuit : 0 = jour, 1 = nuit.
 * Valeur « transitoire » mutable, lue à chaque frame dans useFrame (pas de re-render React).
 * Animée par useThemeTransition ; lue par l'éclairage temps réel, les matériaux émissifs,
 * le bloom, le fond… et plus tard par le fondu des lightmaps bakées.
 */
export const nightBlend = { value: useAppStore.getState().theme === 'night' ? 1 : 0 }

export const lerp = (from: number, to: number, t: number): number => from + (to - from) * t
