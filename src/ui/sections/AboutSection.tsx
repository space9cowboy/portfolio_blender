import { useContent } from '../../content/useContent'

export function AboutSection() {
  const { profile } = useContent()
  return (
    <div className="section">
      <p className="section__lead">
        {profile.name} — {profile.title}
      </p>
      <p className="section__muted">{profile.location}</p>
      {profile.bio.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </div>
  )
}
