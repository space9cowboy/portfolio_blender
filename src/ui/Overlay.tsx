import { ContentPanel } from './ContentPanel'
import { Header } from './Header'
import { HoverHint } from './HoverHint'
import { useDocumentTheme } from './hooks/useDocumentTheme'
import { useEscapeKey } from './hooks/useEscapeKey'
import { useViewportLayout } from './hooks/useViewportLayout'
import { LanguageSwitcher } from './LanguageSwitcher'
import { LoadingScreen } from './LoadingScreen'
import { SectionNav } from './SectionNav'
import { ThemeToggle } from './ThemeToggle'

/** Interface HTML au-dessus du canvas. */
export function Overlay() {
  useViewportLayout()
  useDocumentTheme()
  useEscapeKey()

  return (
    <div className="overlay">
      <SectionNav />
      <Header />
      <div className="controls">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
      <HoverHint />
      <ContentPanel />
      <LoadingScreen />
    </div>
  )
}
