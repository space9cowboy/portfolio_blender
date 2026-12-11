import { useEffect, useRef } from 'react'
import { useContent } from '../../content/useContent'

/** `anchor` = id du hobby lié à l'objet cliqué (cf. objects.ts) : mis en avant et visible. */
export function HobbiesSection({ anchor }: { anchor?: string | undefined }) {
  const { hobbies } = useContent()
  const highlighted = useRef<HTMLElement>(null)

  useEffect(() => {
    highlighted.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [anchor])

  return (
    <div className="section">
      {hobbies.map((hobby) => {
        const isAnchor = hobby.id === anchor
        return (
          <section
            key={hobby.id}
            ref={isAnchor ? highlighted : undefined}
            className="card"
            data-highlighted={isAnchor}
          >
            <h3>{hobby.title}</h3>
            <p>{hobby.description}</p>
          </section>
        )
      })}
    </div>
  )
}
