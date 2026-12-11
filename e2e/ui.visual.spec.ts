import { existsSync } from 'node:fs'
import { PANEL_OBJECTS, expect, test } from './fixtures'

/**
 * Captures de référence de l'interface HTML, canvas WebGL masqué (le rendu 3D logiciel varie
 * d'une machine à l'autre : pas de comparaison au pixel de la scène).
 *
 * Le rendu des polices dépend du système : chaque plateforme a ses propres captures
 * (suffixe -darwin, -linux…). Sans capture pour la plateforme courante, le test est ignoré.
 * Pour (re)générer : pnpm test:e2e:update-ui
 */
const screenshotOptions = {
  animations: 'disabled',
  caret: 'hide',
  maxDiffPixelRatio: 0.01,
} as const

test.describe('interface hors canvas', { tag: '@visual' }, () => {
  test.beforeEach(async ({ app, page }, testInfo) => {
    const baseline = testInfo.snapshotPath(`${testInfo.title}.png`, { kind: 'screenshot' })
    test.skip(
      !existsSync(baseline) && testInfo.config.updateSnapshots !== 'all',
      `pas de capture de référence pour ${process.platform} (pnpm test:e2e:update-ui)`,
    )
    await app.goto()
    await page.addStyleTag({ content: '.canvas-container { visibility: hidden !important; }' })
  })

  test('vue-ensemble', async ({ page }) => {
    await expect(page).toHaveScreenshot('vue-ensemble.png', screenshotOptions)
  })

  test('panneau-ouvert', async ({ app, page }) => {
    const [first] = PANEL_OBJECTS
    if (!first) throw new Error('Aucun objet interactif dans objects.ts')
    await app.activateObject(first.id)
    await app.expectPanelOpen(first)
    await expect(page).toHaveScreenshot('panneau-ouvert.png', screenshotOptions)
  })
})
