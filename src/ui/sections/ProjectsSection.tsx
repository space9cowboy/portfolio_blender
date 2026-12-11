import { useTranslation } from 'react-i18next'
import { useContent } from '../../content/useContent'

export function ProjectsSection() {
  const { t } = useTranslation()
  const { projects } = useContent()
  return (
    <div className="section">
      {projects.map((project) => (
        <article key={project.id} className="card">
          <h3>
            {project.title}
            {project.year !== undefined && <span className="card__year">{project.year}</span>}
          </h3>
          {project.images.map((image) => (
            <img
              key={image.src}
              src={image.src}
              alt={image.alt}
              loading="lazy"
              className="card__image"
            />
          ))}
          <p>{project.description}</p>
          {project.stack.length > 0 && (
            <ul className="tags" aria-label={t('projects.stack')}>
              {project.stack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          )}
          {project.links.length > 0 && (
            <ul className="links" aria-label={t('projects.links')}>
              {project.links.map((link) => (
                <li key={link.url}>
                  <a href={link.url} target="_blank" rel="noreferrer">
                    {link.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  )
}
