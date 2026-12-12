import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Theme } from '../config/lighting'
import { OBJECTS, type ObjectId } from '../config/objects'
import { detectBrowserLanguage, isLanguage, type Language } from '../i18n/languages'

interface AppState {
  /** Objet ouvert (caméra zoomée + panneau). null = vue d'ensemble. */
  selectedId: ObjectId | null
  /** Objet survolé (contour + libellé). */
  hoveredId: ObjectId | null
  theme: Theme
  language: Language
  /** Chargement des assets 3D (alimenté depuis la scène). */
  loading: { active: boolean; progress: number }

  select: (id: ObjectId) => void
  clearSelection: () => void
  setHovered: (id: ObjectId | null) => void
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  setLanguage: (language: Language) => void
  setLoading: (loading: AppState['loading']) => void
}

// Règle et clé localStorage reprises dans public/theme-init.js (thème posé avant React).
const initialTheme = (): Theme =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'night'
    : 'day'

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      selectedId: null,
      hoveredId: null,
      theme: initialTheme(),
      language: detectBrowserLanguage(),
      loading: { active: false, progress: 0 },

      select: (id) => {
        if (OBJECTS[id].interaction.type === 'none') return
        set({ selectedId: id })
      },
      clearSelection: () => {
        set({ selectedId: null })
      },
      setHovered: (id) => {
        set({ hoveredId: id })
      },
      setTheme: (theme) => {
        set({ theme })
      },
      toggleTheme: () => {
        set((state) => ({ theme: state.theme === 'day' ? 'night' : 'day' }))
      },
      setLanguage: (language) => {
        set({ language })
      },
      setLoading: (loading) => {
        set({ loading })
      },
    }),
    {
      name: 'portfolio-settings',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Seules les préférences sont persistées ; la sélection repart à zéro au rechargement.
      partialize: (state) => ({ theme: state.theme, language: state.language }),
      // Protège contre un localStorage modifié à la main.
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<Pick<AppState, 'theme' | 'language'>>
        return {
          ...current,
          theme: saved.theme === 'day' || saved.theme === 'night' ? saved.theme : current.theme,
          language: isLanguage(saved.language) ? saved.language : current.language,
        }
      },
    },
  ),
)
