import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { OBJECTS, type ObjectId, type SectionId } from '../config/objects'
import { useContent } from '../content/useContent'
import { useAppStore } from '../store/useAppStore'
import { AboutSection } from './sections/AboutSection'
import { ContactSection } from './sections/ContactSection'
import { HobbiesSection } from './sections/HobbiesSection'
import { ProjectsSection } from './sections/ProjectsSection'
import { SkillsSection } from './sections/SkillsSection'

function renderSection(section: SectionId, anchor: string | undefined): ReactNode {
  switch (section) {
    case 'about':
      return <AboutSection />
    case 'skills':
      return <SkillsSection />
    case 'projects':
      return <ProjectsSection />
    case 'hobbies':
      return <HobbiesSection anchor={anchor} />
    case 'contact':
      return <ContactSection />
  }
}

/**
 * Panneau de contenu lié à l'objet sélectionné.
 * Desktop : colonne à droite. Mobile : plein écran (cf. useViewportLayout + CSS).
 * Reste monté pendant l'animation de fermeture en gardant la dernière section affichée.
 */
export function ContentPanel() {
  const { t } = useTranslation()
  const { sections } = useContent()
  const selectedId = useAppStore((state) => state.selectedId)
  const clearSelection = useAppStore((state) => state.clearSelection)
  const backButton = useRef<HTMLButtonElement>(null)

  const [shownId, setShownId] = useState<ObjectId | null>(selectedId)
  if (selectedId !== null && selectedId !== shownId) setShownId(selectedId)

  const interaction = shownId ? OBJECTS[shownId].interaction : null
  const open = selectedId !== null && interaction?.type === 'panel'

  useEffect(() => {
    if (open) backButton.current?.focus({ preventScroll: true })
  }, [open, selectedId])

  return (
    <aside
      className="panel"
      data-open={open}
      inert={!open}
      aria-hidden={!open}
      aria-labelledby="panel-title"
    >
      {interaction?.type === 'panel' && (
        <>
          <div className="panel__bar">
            <button ref={backButton} type="button" className="back-button" onClick={clearSelection}>
              <span aria-hidden="true">←</span> {t('back')}
            </button>
            <kbd className="panel__kbd" aria-hidden="true">
              Esc
            </kbd>
          </div>
          <h2 id="panel-title" className="panel__title">
            {sections[interaction.section].title}
          </h2>
          <div className="panel__body">
            {renderSection(interaction.section, interaction.anchor)}
          </div>
        </>
      )}
    </aside>
  )
}
