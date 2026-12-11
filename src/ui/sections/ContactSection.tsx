import { useTranslation } from 'react-i18next'
import { useContent } from '../../content/useContent'

export function ContactSection() {
  const { t } = useTranslation()
  const { contact } = useContent()
  return (
    <div className="section">
      <p className="section__lead">{contact.intro}</p>
      <h3>{t('contact.emailLabel')}</h3>
      <p>
        <a className="button" href={`mailto:${contact.email}`}>
          {contact.email}
        </a>
      </p>
      {contact.socials.length > 0 && (
        <>
          <h3>{t('contact.socialsLabel')}</h3>
          <ul className="links">
            {contact.socials.map((social) => (
              <li key={social.id}>
                <a href={social.url} target="_blank" rel="noreferrer me">
                  {social.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
