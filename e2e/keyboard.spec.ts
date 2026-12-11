import { PANEL_OBJECTS, expect, test } from './fixtures'

test.describe('navigation clavier', () => {
  test('Tab atteint les objets, Entrée ouvre, Échap ferme et rend le focus', async ({
    app,
    page,
  }) => {
    await app.goto()

    // Depuis le haut de page, Tab parcourt les objets dans l'ordre de objects.ts.
    for (const config of PANEL_OBJECTS) {
      await page.keyboard.press('Tab')
      const button = app.objectButton(config.id)
      await expect(button).toBeFocused()
      // La navigation, discrète au repos, devient visible au focus.
      await expect(app.objectNav).toHaveCSS('opacity', '1')
      await expect(button).toBeInViewport()
    }

    const target = PANEL_OBJECTS.at(-1)
    if (!target) throw new Error('Aucun objet interactif dans objects.ts')
    await page.keyboard.press('Enter')
    await app.expectPanelOpen(target)
    // Le focus passe dans le panneau (bouton Retour).
    await expect(app.backButton).toBeFocused()

    await page.keyboard.press('Escape')
    await app.expectPanelClosed()
    // …puis revient sur le bouton qui a ouvert le panneau.
    await expect(app.objectButton(target.id)).toBeFocused()
  })

  test('Entrée sur Retour ferme le panneau', async ({ app, page }) => {
    const [first] = PANEL_OBJECTS
    if (!first) throw new Error('Aucun objet interactif dans objects.ts')
    await app.goto()
    await app.activateObject(first.id)
    await expect(app.backButton).toBeFocused()
    await page.keyboard.press('Enter')
    await app.expectPanelClosed()
    await expect(app.objectButton(first.id)).toBeFocused()
  })
})
