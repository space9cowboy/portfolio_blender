import { useTranslation } from 'react-i18next'
import { OBJECT_LIST } from '../config/objects'
import { useContent } from '../content/useContent'
import { useAppStore } from '../store/useAppStore'

/**
 * Navigation clavier / lecteur d'écran : un bouton par objet interactif.
 * Invisible tant qu'elle n'a pas le focus (Tab depuis le haut de page).
 * Chaque bouton déclenche la même action que le clic 3D (select) : elle sert aussi aux tests e2e.
 */
export function SectionNav() {
  const { t } = useTranslation()
  const { objects } = useContent()
  const select = useAppStore((state) => state.select)
  const targets = OBJECT_LIST.filter((config) => config.interaction.type === 'panel')

  return (
    <nav className="section-nav" aria-label={t('skipToContent')} data-testid="object-nav">
      <p className="section-nav__title">{t('skipToContent')}</p>
      <ul>
        {targets.map((config) => (
          <li key={config.id}>
            <button
              type="button"
              data-testid={`object-nav-${config.id}`}
              data-object-id={config.id}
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
