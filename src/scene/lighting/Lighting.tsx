import { LIGHTING_MODE } from '../../config/lighting'
import { BakedLighting } from './baked/BakedLighting'
import { RealtimeLighting } from './RealtimeLighting'
import { SceneBackground } from './SceneBackground'
import { useThemeTransition } from './useThemeTransition'

/** Point d'entrée de l'éclairage : même transition jour / nuit quelle que soit la stratégie. */
export function Lighting() {
  useThemeTransition()

  return (
    <>
      <SceneBackground />
      {LIGHTING_MODE === 'baked' ? <BakedLighting /> : <RealtimeLighting />}
    </>
  )
}
