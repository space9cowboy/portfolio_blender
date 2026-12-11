import { useTranslation } from 'react-i18next'
import { useAppStore } from '../store/useAppStore'

/** Affiché pendant le chargement des GLB / textures (rien à charger avec les placeholders). */
export function LoadingScreen() {
  const { t } = useTranslation()
  const { active, progress } = useAppStore((state) => state.loading)
  if (!active) return null

  return (
    <div className="loading" role="status">
      <p>{t('loading')}</p>
      <div className="loading__bar">
        <div className="loading__fill" style={{ transform: `scaleX(${progress / 100})` }} />
      </div>
    </div>
  )
}
