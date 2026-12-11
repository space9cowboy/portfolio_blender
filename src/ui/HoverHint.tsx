import { useTranslation } from 'react-i18next'
import { useContent } from '../content/useContent'
import { useAppStore } from '../store/useAppStore'
import { useMediaQuery } from './hooks/useMediaQuery'

/** Bandeau bas : nom de l'objet survolé, sinon consigne. */
export function HoverHint() {
  const { t } = useTranslation()
  const { objects } = useContent()
  const hoveredId = useAppStore((state) => state.hoveredId)
  const selectedId = useAppStore((state) => state.selectedId)
  const isTouch = useMediaQuery('(hover: none)')

  if (selectedId !== null) return null
  const text = hoveredId ? objects[hoveredId].label : isTouch ? t('hintTouch') : t('hint')

  return (
    <p className="hint" aria-live="polite" data-active={hoveredId !== null}>
      {text}
    </p>
  )
}
