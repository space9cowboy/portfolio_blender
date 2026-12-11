import { PANEL_OBJECTS, expect, test } from './fixtures'

/**
 * Tests rapides, aussi lancés contre la production après chaque déploiement :
 *   BASE_URL=https://… pnpm test:e2e --project=desktop-chromium --grep @smoke
 */
test.describe('chargement', { tag: '@smoke' }, () => {
  test('la page se charge, le canvas WebGL est visible, sans erreur console', async ({
    app,
    consoleProblems,
    page,
  }) => {
    await app.goto()

    // goto() attend déjà que le canvas soit visible et couvre toute la fenêtre.
    await expect(app.canvas).toBeVisible()
    // Contexte WebGL réellement créé (pas le message de repli « WebGL non supporté »).
    expect(
      await app.canvas.evaluate((canvas: HTMLCanvasElement) =>
        Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl')),
      ),
    ).toBe(true)
    await expect(page.locator('.webgl-error')).toHaveCount(0)

    // Laisse la scène tourner un peu pour capter les erreurs asynchrones (shaders, chargements).
    await page.waitForTimeout(1_000)
    expect(consoleProblems.messages).toEqual([])
  })

  test('un objet ouvre son panneau et Retour le ferme', async ({ app, consoleProblems }) => {
    const [first] = PANEL_OBJECTS
    if (!first) throw new Error('Aucun objet interactif dans objects.ts')
    await app.goto()

    await app.activateObject(first.id)
    await app.expectPanelOpen(first)
    await app.backButton.click()
    await app.expectPanelClosed()

    expect(consoleProblems.messages).toEqual([])
  })

  test('/healthz répond 200', async ({ request, baseURL }) => {
    // Endpoint servi par Nginx : absent du serveur de dev Vite.
    test.skip(!process.env.BASE_URL, 'uniquement contre l’image Docker ou un environnement déployé')
    const response = await request.get(new URL('/healthz', baseURL).toString())
    expect(response.status()).toBe(200)
    expect((await response.text()).trim()).toBe('ok')
  })
})
