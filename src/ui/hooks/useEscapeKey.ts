import { useEffect } from 'react'
import { useAppStore } from '../../store/useAppStore'

/** Échap = retour à la vue d'ensemble. */
export function useEscapeKey(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const { selectedId, clearSelection } = useAppStore.getState()
      if (selectedId === null) return
      event.preventDefault()
      clearSelection()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])
}
