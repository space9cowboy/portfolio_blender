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
