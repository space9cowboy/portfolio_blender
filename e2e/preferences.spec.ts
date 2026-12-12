import { RESOLVED_CONTENT } from '../src/content/resolve'
import { PANEL_OBJECTS, SETTINGS_KEY, expect, test } from './fixtures'

const [firstObject] = PANEL_OBJECTS

test.describe('jour / nuit', () => {
  test('le thème bascule et persiste après rechargement', async ({ app, page }) => {
    await app.goto()
    const html = page.locator('html')
    // colorScheme: 'light' dans playwright.config.ts → jour par défaut.
    await expect(app.themeToggle).toHaveAttribute('data-theme', 'day')
    await expect(html).toHaveAttribute('data-theme', 'day')
    await expect(app.themeToggle).toHaveAccessibleName(RESOLVED_CONTENT.fr.ui.theme.toNight)

    await app.themeToggle.click()
    await expect(app.themeToggle).toHaveAttribute('data-theme', 'night')
    await expect(html).toHaveAttribute('data-theme', 'night')
    await expect(app.themeToggle).toHaveAccessibleName(RESOLVED_CONTENT.fr.ui.theme.toDay)

    await page.reload()
    await app.waitForScene()
    await expect(app.themeToggle).toHaveAttribute('data-theme', 'night')
    await expect(html).toHaveAttribute('data-theme', 'night')
    const saved = await page.evaluate((key) => localStorage.getItem(key), SETTINGS_KEY)
    expect(saved).toContain('"theme":"night"')

    await app.themeToggle.click()
    await page.reload()
    await expect(app.themeToggle).toHaveAttribute('data-theme', 'day')
  })

  test.describe('système en mode sombre', () => {
    test.use({ colorScheme: 'dark' })

    test('le premier chargement suit prefers-color-scheme', async ({ app }) => {
      await app.goto()
      await expect(app.themeToggle).toHaveAttribute('data-theme', 'night')
    })

    // public/theme-init.js pose le thème avant le premier affichage : sans lui, le fond reste
    // clair jusqu'au chargement de React. On bloque React pour n'observer que ce script.
    for (const { saved, expected } of [
      { saved: null, expected: 'night' },
      { saved: 'day', expected: 'day' },
    ]) {
      test(`thème posé avant React (choix enregistré : ${saved ?? 'aucun'})`, async ({ page }) => {
        await page.route(/\/src\/main\.tsx|\/assets\/index-.*\.js/, (route) => route.abort())
        await page.addInitScript(
          ([key, theme]) => {
            if (theme) localStorage.setItem(key, JSON.stringify({ state: { theme }, version: 1 }))
          },
          [SETTINGS_KEY, saved] as const,
        )
        await page.goto('/')
        await expect(page.locator('html')).toHaveAttribute('data-theme', expected)
      })
    }
  })
})

test.describe('langue', () => {
  test('FR → EN : les textes changent et persistent après rechargement', async ({ app, page }) => {
    if (!firstObject) throw new Error('Aucun objet interactif dans objects.ts')
    const { fr, en } = RESOLVED_CONTENT
    await app.goto()

    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    await expect(app.languageButton('fr')).toHaveAttribute('aria-pressed', 'true')
    await expect(app.objectButton(firstObject.id)).toHaveText(fr.objects[firstObject.id].label)
    await expect(page).toHaveTitle(fr.meta.siteTitle)

    await app.languageButton('en').click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(app.languageButton('en')).toHaveAttribute('aria-pressed', 'true')
    await expect(app.languageButton('fr')).toHaveAttribute('aria-pressed', 'false')
    await expect(app.objectButton(firstObject.id)).toHaveText(en.objects[firstObject.id].label)
    await expect(page).toHaveTitle(en.meta.siteTitle)

    // Le panneau suit aussi la langue.
    await app.activateObject(firstObject.id)
    await expect(app.backButton).toContainText(en.ui.back)
    await expect(app.panelTitle).toHaveText(en.sections[firstObject.interaction.section].title)
    await page.keyboard.press('Escape')

    await page.reload()
    await app.waitForScene()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(app.languageButton('en')).toHaveAttribute('aria-pressed', 'true')
    await expect(app.objectButton(firstObject.id)).toHaveText(en.objects[firstObject.id].label)
  })

  const detection = [
    { locale: 'fr-FR', expected: 'fr' },
    { locale: 'fr-CA', expected: 'fr' },
    { locale: 'en-US', expected: 'en' },
    // Langue non supportée : repli sur l'anglais (FALLBACK_LANGUAGE).
    { locale: 'de-DE', expected: 'en' },
  ] as const

  for (const { locale, expected } of detection) {
    test.describe(`navigateur en ${locale}`, () => {
      test.use({ locale })

      test(`premier chargement en « ${expected} »`, async ({ app, page }) => {
        await app.goto()
        await expect(page.locator('html')).toHaveAttribute('lang', expected)
        await expect(app.languageButton(expected)).toHaveAttribute('aria-pressed', 'true')
      })
    })
  }

  test.describe('choix mémorisé', () => {
    test.use({ locale: 'fr-FR' })

    test('la langue enregistrée l’emporte sur celle du navigateur', async ({ app, page }) => {
      await page.addInitScript((key) => {
        if (!localStorage.getItem(key)) {
          localStorage.setItem(key, JSON.stringify({ state: { language: 'en' }, version: 1 }))
        }
      }, SETTINGS_KEY)
      await app.goto()
      await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    })
  })
})
