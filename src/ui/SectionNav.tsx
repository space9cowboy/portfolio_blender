import { useTranslation } from 'react-i18next'
import { OBJECT_LIST } from '../config/objects'
import { useContent } from '../content/useContent'
import { useAppStore } from '../store/useAppStore'

/**
 * Navigation clavier / lecteur d'écran : un bouton par objet interactif.
 * Invisible tant qu'elle n'a pas le focus (Tab depuis le haut de page).
 */
export function SectionNav() {
  const { t } = useTranslation()
  const { objects } = useContent()
  const select = useAppStore((state) => state.select)
  const targets = OBJECT_LIST.filter((config) => config.interaction.type === 'panel')

  return (
    <nav className="section-nav" aria-label={t('skipToContent')}>
      <p className="section-nav__title">{t('skipToContent')}</p>
      <ul>
        {targets.map((config) => (
          <li key={config.id}>
            <button
              type="button"
              onClick={() => {
                select(config.id)
              }}
            >
              {objects[config.id].label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
