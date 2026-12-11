import { useProgress } from '@react-three/drei'
import { useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'

/** Relaie la progression du LoadingManager de three vers le store (lu par l'UI). */
export function LoadingTracker() {
  const active = useProgress((state) => state.active)
  const progress = useProgress((state) => state.progress)
  const setLoading = useAppStore((state) => state.setLoading)

  useEffect(() => {
    setLoading({ active, progress })
  }, [active, progress, setLoading])

  return null
}
