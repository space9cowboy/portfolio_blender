import { useEffect } from 'react'
import { LAYOUT, panelWidthFor } from '../../config/scene'

/**
 * Publie la mise en page (mobile / desktop, largeur du panneau) en attributs + variables CSS,
 * depuis les mêmes constantes que le calcul caméra (src/config/scene.ts).
 */
export function useViewportLayout(): void {
  useEffect(() => {
    const root = document.documentElement
    const update = () => {
      const width = window.innerWidth
      root.dataset.layout = width < LAYOUT.mobileBreakpointPx ? 'mobile' : 'desktop'
      root.style.setProperty('--panel-width', `${panelWidthFor(width)}px`)
    }
    update()
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('resize', update)
    }
  }, [])
}
