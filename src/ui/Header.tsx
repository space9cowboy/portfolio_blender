import { useContent } from '../content/useContent'

export function Header() {
  const { profile } = useContent()
  return (
    <header className="header">
      <p className="header__name">{profile.name}</p>
      <p className="header__title" data-testid="header-title">
        {profile.title}
      </p>
    </header>
  )
}
