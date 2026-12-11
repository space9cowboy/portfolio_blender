import { useEffect } from 'react'
import { LIGHTING_PRESETS } from '../../config/lighting'
import { useAppStore } from '../../store/useAppStore'

/** Reflète le thème jour / nuit sur <html data-theme> (styles de l'UI) et la barre du navigateur. */
export function useDocumentTheme(): void {
  const theme = useAppStore((state) => state.theme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', LIGHTING_PRESETS[theme].background)
  }, [theme])
}
