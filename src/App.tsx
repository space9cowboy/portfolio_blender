import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { ErrorBoundary } from './lib/ErrorBoundary'
import { Overlay } from './ui/Overlay'

// three + R3F dans un chunk séparé : l'interface s'affiche avant que la 3D soit prête.
const Experience = lazy(() =>
  import('./scene/Experience').then((module) => ({ default: module.Experience })),
)

export function App() {
  const { t } = useTranslation()
  return (
    <>
      <div className="canvas-container" data-testid="scene">
        <ErrorBoundary fallback={<p className="webgl-error">{t('webglError')}</p>} label="WebGL">
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </ErrorBoundary>
      </div>
      <Overlay />
    </>
  )
}
