import { RESOLVED_CONTENT } from '../src/content/resolve'
import { DECOR_OBJECTS, PANEL_OBJECTS, expect, test, type AppPage } from './fixtures'

const fr = RESOLVED_CONTENT.fr

/**
 * Point écran sans objet interactif ni élément d'interface (bas de l'écran, à 30 % de la
 * largeur) : un clic y déclenche onPointerMissed. En dev, la sonde vérifie qu'il est bien vide
 * pour chaque objet ouvert, ce qui valide aussi son usage contre le build de production.
 * Si un GLB ou un cadrage change et que ce point touche un objet, le test le signale : choisir
 * un autre point.
 */
function emptyPoint(app: AppPage) {
  const viewport = app.page.viewportSize()
  if (!viewport) throw new Error('viewport inconnu')
  return { x: Math.round(viewport.width * 0.3), y: viewport.height - 12 }
}

test.describe('objets de la pièce', () => {
  test.beforeEach(async ({ app }) => {
    await app.goto()
  })

  test('la navigation accessible a un bouton par objet interactif, aucun pour le décor', async ({
    app,
  }) => {
    for (const config of PANEL_OBJECTS) {
      await expect(app.objectButton(config.id)).toHaveText(fr.objects[config.id].label)
    }
    for (const config of DECOR_OBJECTS) {
      await expect(app.objectButton(config.id)).toHaveCount(0)
    }
    await expect(app.objectNav.getByRole('button')).toHaveCount(PANEL_OBJECTS.length)
  })

  for (const config of PANEL_OBJECTS) {
    test.describe(config.id, () => {
      test(`ouvre la section ${config.interaction.section}, Retour ferme`, async ({
        app,
        consoleProblems,
      }) => {
        await app.activateObject(config.id)
        await app.expectPanelOpen(config)
        await expect(app.panelTitle).toHaveText(fr.sections[config.interaction.section].title)
        const { anchor } = config.interaction
        if (anchor) {
          // L'élément lié à l'objet (ex. le hobby « guitare ») est mis en avant.
          const hobby = fr.hobbies.find((item) => item.id === anchor)
          expect(hobby, `hobby « ${anchor} » dans content.ts`).toBeDefined()
          const highlighted = app.panel.locator('[data-highlighted="true"]')
          await expect(highlighted).toHaveCount(1)
          await expect(highlighted).toContainText(hobby?.title ?? '')
        }

        await app.backButton.click()
        await app.expectPanelClosed()
        expect(consoleProblems.messages).toEqual([])
      })

      test('Échap ferme', async ({ app, page }) => {
        await app.activateObject(config.id)
        await app.expectPanelOpen(config)
        await page.keyboard.press('Escape')
        await app.expectPanelClosed()
      })

      test('un clic dans le vide ferme', async ({ app, page, isMobile }) => {
        test.skip(isMobile, 'sur mobile le panneau est plein écran : pas de vide où cliquer')
        await app.activateObject(config.id)
        await app.expectPanelOpen(config)

        const point = emptyPoint(app)
        if (await app.hasTestApi()) {
          await app.settledCamera()
          expect(await app.pick(point), 'le point choisi doit être vide').toBeNull()
        }
        // Aucun élément d'interface ne recouvre ce point : le clic arrive bien au canvas.
        expect(
          await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.tagName, point),
        ).toBe('CANVAS')
        await page.mouse.click(point.x, point.y)
        await app.expectPanelClosed()
      })

      // Un test par objet (et non une boucle sur toute la pièce) : chaque transition caméra a
      // son propre budget de temps, qui ne dépend pas du nombre d'objets de objects.ts.
      test('la caméra zoome sur l’objet puis revient à la vue d’ensemble', async ({ app }) => {
        test.skip(!(await app.hasTestApi()), 'sonde de test absente (build de production)')
        const overview = await app.settledCamera()

        await app.activateObject(config.id)
        await app.expectPanelOpen(config)
        expect(await app.selectedId()).toBe(config.id)
        if (config.camera) {
          await expect.poll(async () => (await app.camera()).zoom).toBeGreaterThan(overview.zoom)
        }
        await app.settledCamera()

        await app.page.keyboard.press('Escape')
        await app.expectPanelClosed()
        await expect.poll(async () => (await app.camera()).zoom).toBeCloseTo(overview.zoom, 3)
        const back = await app.settledCamera()
        expect(back.position[0]).toBeCloseTo(overview.position[0], 3)
        expect(back.position[1]).toBeCloseTo(overview.position[1], 3)
        expect(back.position[2]).toBeCloseTo(overview.position[2], 3)
      })

      test('le clic 3D ouvre le même panneau que la navigation', async ({ app, page }) => {
        test.skip(!(await app.hasTestApi()), 'sonde de test absente (build de production)')
        await app.settledCamera()

        const point = await app.project(config.id)
        expect(point, `${config.id} doit être dans le champ`).not.toBeNull()
        if (!point) return
        // Le centre de l'objet doit être atteignable (pas masqué par un autre objet interactif).
        expect(await app.pick(point), `centre de ${config.id}`).toBe(config.id)

        await page.mouse.click(point.x, point.y)
        await app.expectPanelOpen(config)
        await page.keyboard.press('Escape')
        await app.expectPanelClosed()
      })
    })
  }
})
