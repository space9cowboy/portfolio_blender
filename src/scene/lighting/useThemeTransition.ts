import gsap from 'gsap'
import { useEffect } from 'react'
import { THEME_TRANSITION } from '../../config/scene'
import { useAppStore } from '../../store/useAppStore'
import { nightBlend } from './nightBlend'

/** Anime nightBlend vers 0 (jour) ou 1 (nuit) quand le thème change. */
export function useThemeTransition(): void {
  const theme = useAppStore((state) => state.theme)

  useEffect(() => {
    const tween = gsap.to(nightBlend, {
      value: theme === 'night' ? 1 : 0,
      duration: THEME_TRANSITION.duration,
      ease: THEME_TRANSITION.ease,
      overwrite: true,
    })
    return () => {
      tween.kill()
    }
  }, [theme])
}
