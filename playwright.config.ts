import { defineConfig, devices } from '@playwright/test'

/**
 * Tests end-to-end.
 *
 * - Par défaut : serveur Vite lancé automatiquement (pnpm dev) sur http://localhost:5173.
 * - BASE_URL=… : vise un serveur déjà démarré (image Docker sur http://localhost:8080,
 *   staging, production). Aucun serveur n'est lancé dans ce cas.
 */
const baseURL = process.env.BASE_URL ?? 'http://localhost:5173'
const isCI = Boolean(process.env.CI)

/**
 * Linux (CI, conteneurs) : pas de GPU, Chromium rend le WebGL avec SwiftShader. Sans ces options,
 * il y arrive par un repli implicite qui émet « GPU stall due to ReadPixels » dans la console de
 * n'importe quelle page WebGL (même un canvas vide), ce que les tests comptent comme une erreur.
 */
const webglArgs =
  process.platform === 'linux' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  ...(isCI ? { workers: 2 } : {}),
  timeout: 30_000,
  // En CI, Playwright s'arrête avant le timeout du job GitHub : le run finit en échec (pas
  // « annulé ») et le rapport HTML est écrit puis publié en artifact.
  ...(isCI ? { globalTimeout: 12 * 60_000 } : {}),
  expect: { timeout: 10_000 },
  reporter: isCI
    ? [['github'], ['html', { open: 'never' }], ['list']]
    : [['html', { open: 'never' }], ['list']],

  use: {
    baseURL,
    // Contexte reproductible : langue, thème clair et animations réduites (transitions
    // caméra et CSS instantanées).
    locale: 'fr-FR',
    colorScheme: 'light',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    launchOptions: { args: webglArgs },
  },

  // channel 'chromium' : nouveau mode headless (vrai Chromium). Le « headless shell » par défaut
  // composite le WebGL en logiciel et inonde la console d'avertissements « GPU stall due to
  // ReadPixels » qui ne viennent pas de l'application.

  projects: [
    {
      name: 'desktop-chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        channel: 'chromium',
      },
    },
    {
      name: 'mobile-chromium',
      use: { ...devices['Pixel 7'], channel: 'chromium' },
    },
  ],

  ...(process.env.BASE_URL
    ? {}
    : {
        webServer: {
          // --bypass-lock : Vite 8 refuse sinon de démarrer si un autre `pnpm dev` du projet tourne.
          command: 'pnpm dev --port 5173 --strictPort --bypass-lock',
          url: baseURL,
          reuseExistingServer: !isCI,
          timeout: 120_000,
        },
      }),
})
