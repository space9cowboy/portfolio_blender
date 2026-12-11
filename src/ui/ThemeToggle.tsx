import { useTranslation } from 'react-i18next'
import { useAppStore } from '../store/useAppStore'

export function ThemeToggle() {
  const { t } = useTranslation()
  const theme = useAppStore((state) => state.theme)
  const toggleTheme = useAppStore((state) => state.toggleTheme)
  const label = theme === 'day' ? t('theme.toNight') : t('theme.toDay')

  return (
    <button
      type="button"
      className="icon-button"
      data-testid="theme-toggle"
      data-theme={theme}
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      {theme === 'day' ? (
        // Lune
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </svg>
      ) : (
        // Soleil
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      )}
    </button>
  )
}
