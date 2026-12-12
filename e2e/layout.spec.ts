import { PANEL_OBJECTS, expect, test } from './fixtures'

const [firstObject] = PANEL_OBJECTS

test.describe('mobile', () => {
  test('le panneau s’ouvre en plein écran', async ({ app, page, isMobile }) => {
    test.skip(!isMobile, 'projet mobile uniquement')
    if (!firstObject) throw new Error('Aucun objet interactif dans objects.ts')
    await app.goto()
    await expect(page.locator('html')).toHaveAttribute('data-layout', 'mobile')

    await app.activateObject(firstObject.id)
    await app.expectPanelOpen(firstObject)
    const viewport = page.viewportSize()
    await expect
      .poll(async () => {
        const box = await app.panel.boundingBox()
        return box && { x: box.x, y: box.y, width: box.width, height: box.height }
      })
      .toEqual({ x: 0, y: 0, width: viewport?.width, height: viewport?.height })
    // Les contrôles (langue, thème) passent sous le panneau.
    await expect(app.themeToggle).toBeHidden()
  })
})

test.describe('desktop', () => {
  test('le panneau est une colonne à droite et la scène reste visible', async ({
    app,
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'projet desktop uniquement')
    if (!firstObject) throw new Error('Aucun objet interactif dans objects.ts')
    await app.goto()
    await expect(page.locator('html')).toHaveAttribute('data-layout', 'desktop')

    await app.activateObject(firstObject.id)
    await app.expectPanelOpen(firstObject)
    const viewport = page.viewportSize()
    const box = await app.panel.boundingBox()
    expect(box).not.toBeNull()
    expect(box?.width).toBeLessThan((viewport?.width ?? 0) / 2)
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeGreaterThan((viewport?.width ?? 0) - 40)
    await expect(app.themeToggle).toBeVisible()
  })
})

test.describe('en-tête', () => {
  // Largeurs : petit mobile, puis desktop étroit (panneau ouvert, les contrôles se décalent).
  for (const { width, height, panel } of [
    { width: 375, height: 667, panel: false },
    { width: 800, height: 600, panel: true },
  ]) {
    test(`un titre long ne passe pas sous les contrôles (${width} px)`, async ({ app, page }) => {
      if (!firstObject) throw new Error('Aucun objet interactif dans objects.ts')
      await page.setViewportSize({ width, height })
      await app.goto()
      if (panel) {
        await app.activateObject(firstObject.id)
        await app.expectPanelOpen(firstObject)
      }
      const title = page.getByTestId('header-title')
      await title.evaluate((element) => {
        element.textContent = 'Développeur front-end et artiste 3D temps réel'
      })
      await expect
        .poll(async () => {
          const header = await title.boundingBox()
          const controls = await app.languageSwitcher.boundingBox()
          return header && controls && header.x + header.width <= controls.x
        })
        .toBe(true)
    })
  }
})

test.describe('panneau', () => {
  test('une nouvelle section s’ouvre en haut, même si la précédente était défilée', async ({
    app,
    page,
  }) => {
    const projects = PANEL_OBJECTS.find((config) => config.interaction.section === 'projects')
    const other = PANEL_OBJECTS.find((config) => config.interaction.section === 'hobbies')
    if (!projects || !other) throw new Error('Sections projects / hobbies absentes de objects.ts')
    // Téléphone à l'horizontale : les deux sections dépassent de l'écran.
    await page.setViewportSize({ width: 844, height: 390 })
    await app.goto()
    const body = page.getByTestId('panel-body')

    await app.activateObject(other.id)
    await app.expectPanelOpen(other)
    await body.evaluate((element) => {
      element.scrollTo({ top: element.scrollHeight, behavior: 'instant' })
    })
    await expect.poll(() => body.evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
    await page.keyboard.press('Escape')
    await app.expectPanelClosed()

    await app.activateObject(projects.id)
    await app.expectPanelOpen(projects)
    expect(await body.evaluate((element) => element.scrollTop)).toBe(0)
  })
})
