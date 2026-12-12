import {
  expect,
  test as base,
  type ConsoleMessage,
  type Locator,
  type Page,
} from '@playwright/test'
import {
  OBJECT_LIST,
  isInteractive,
  type Interaction,
  type ObjectConfig,
  type ObjectId,
} from '../src/config/objects'
import type { CameraSnapshot, ScreenPoint } from '../src/testing/types'

export type PanelObject = ObjectConfig & { interaction: Extract<Interaction, { type: 'panel' }> }
const isPanelObject = (config: ObjectConfig): config is PanelObject =>
  config.interaction.type === 'panel'

/** Objets cliquables (ceux qui ouvrent un panneau), dans l'ordre de objects.ts. */
export const PANEL_OBJECTS: readonly PanelObject[] = OBJECT_LIST.filter(isPanelObject)
/** Décor : ni survol ni clic, donc pas de bouton dans la navigation. */
export const DECOR_OBJECTS: readonly ObjectConfig[] = OBJECT_LIST.filter(
  (config) => !isInteractive(config),
)

/** Clé localStorage du store zustand (src/store/useAppStore.ts). */
export const SETTINGS_KEY = 'portfolio-settings'

/**
 * Messages console tolérés. Un seul : l'avertissement de dépréciation de THREE.Clock, émis par
 * une dépendance (R3F) et pas par notre code.
 */
const ALLOWED_CONSOLE_MESSAGES: readonly RegExp[] = [
  /^THREE\.Clock: This module has been deprecated/,
]

export interface ConsoleProblems {
  /** Erreurs / avertissements console et exceptions non interceptées, hors liste blanche. */
  readonly messages: readonly string[]
}

interface Fixtures {
  consoleProblems: ConsoleProblems
  app: AppPage
}

export const test = base.extend<Fixtures>({
  consoleProblems: async ({ page }, use) => {
    const messages: string[] = []
    const onConsole = (message: ConsoleMessage) => {
      const type = message.type()
      if (type !== 'error' && type !== 'warning') return
      const text = message.text()
      if (ALLOWED_CONSOLE_MESSAGES.some((pattern) => pattern.test(text))) return
      messages.push(`[console.${type}] ${text}`)
    }
    page.on('console', onConsole)
    page.on('pageerror', (error) => messages.push(`[pageerror] ${error.message}`))
    await use({ messages })
  },
  app: async ({ page }, use) => {
    await use(new AppPage(page))
  },
})

export { expect }

/** Actions et sélecteurs de l'application (page object). */
export class AppPage {
  readonly scene: Locator
  readonly canvas: Locator
  readonly panel: Locator
  readonly panelTitle: Locator
  readonly backButton: Locator
  readonly themeToggle: Locator
  readonly languageSwitcher: Locator
  readonly objectNav: Locator
  readonly page: Page

  constructor(page: Page) {
    this.page = page
    this.scene = page.getByTestId('scene')
    this.canvas = this.scene.locator('canvas')
    this.panel = page.getByTestId('content-panel')
    this.panelTitle = page.getByTestId('panel-title')
    this.backButton = page.getByTestId('panel-back')
    this.themeToggle = page.getByTestId('theme-toggle')
    this.languageSwitcher = page.getByTestId('language-switcher')
    this.objectNav = page.getByTestId('object-nav')
  }

  objectButton(id: ObjectId): Locator {
    return this.page.getByTestId(`object-nav-${id}`)
  }

  languageButton(language: 'fr' | 'en'): Locator {
    return this.page.getByTestId(`language-${language}`)
  }

  /** Ouvre la page et attend que la scène WebGL soit affichée. */
  async goto(path = '/'): Promise<void> {
    await this.page.goto(path)
    await this.waitForScene()
  }

  async waitForScene(): Promise<void> {
    await expect(this.canvas).toBeVisible()
    // R3F dimensionne le canvas après son premier rendu (300×150 par défaut avant).
    const viewport = this.page.viewportSize()
    await expect
      .poll(async () => {
        const box = await this.canvas.boundingBox()
        return box && { width: Math.round(box.width), height: Math.round(box.height) }
      })
      .toEqual({ width: viewport?.width, height: viewport?.height })
    if (await this.hasTestApi()) {
      // En dev : la sonde est chargée en différé (lazy) ; attend qu'elle soit montée et ait vu
      // quelques frames, sinon les tests qui en dépendent la croiraient absente.
      await expect
        .poll(() => this.page.evaluate(() => window.__PORTFOLIO_TEST__?.frames ?? 0))
        .toBeGreaterThan(2)
    }
  }

  /**
   * Active un objet via la navigation accessible (même action que le clic 3D).
   * Focus + Entrée : la navigation n'est visible qu'au focus, comme pour un utilisateur clavier.
   */
  async activateObject(id: ObjectId): Promise<void> {
    const button = this.objectButton(id)
    await button.focus()
    await button.press('Enter')
  }

  async expectPanelOpen(config: PanelObject): Promise<void> {
    await expect(this.panel).toHaveAttribute('data-open', 'true')
    await expect(this.panel).toHaveAttribute('data-object-id', config.id)
    await expect(this.panel).toHaveAttribute('data-section', config.interaction.section)
    await expect(this.panel).toBeInViewport()
  }

  async expectPanelClosed(): Promise<void> {
    await expect(this.panel).toHaveAttribute('data-open', 'false')
    await expect(this.panel).not.toHaveAttribute('data-object-id')
  }

  /**
   * true si la page vient du serveur de dev Vite, où la sonde de test est toujours montée
   * (après waitForScene) ; false contre un build de production (image Docker, site déployé).
   * Se fonde sur le client Vite injecté dans la page, et non sur la présence de la sonde, qui
   * se charge en différé : la lire trop tôt faisait ignorer des tests au hasard.
   */
  async hasTestApi(): Promise<boolean> {
    return this.page.evaluate(() => document.querySelector('script[src="/@vite/client"]') !== null)
  }

  /**
   * Masque le canvas pour une capture de l'interface seule. En dev, arrête aussi le rendu 3D :
   * sans GPU, la scène masquée continuait d'être rendue à chaque frame et saturait le
   * navigateur, au point que la capture recevait une image d'avant le masquage puis plus
   * aucune. Attend ensuite deux frames peintes, pour que la capture voie le canvas masqué.
   */
  async hideScene(): Promise<void> {
    await this.page.addStyleTag({ content: '.canvas-container { visibility: hidden !important; }' })
    await this.page.evaluate(() => {
      window.__PORTFOLIO_TEST__?.pauseRendering()
    })
    await this.page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve()
            })
          })
        }),
    )
  }

  /** Caméra (sonde de dev uniquement). */
  async camera(): Promise<CameraSnapshot> {
    return this.page.evaluate(() => {
      const api = window.__PORTFOLIO_TEST__
      if (!api) throw new Error('window.__PORTFOLIO_TEST__ absent (build de production ?)')
      return api.camera
    })
  }

  /**
   * Attend la fin de la transition caméra et renvoie la pose finale (sonde de dev uniquement).
   * Laisse d'abord passer quelques frames : juste après une action, la caméra est encore
   * immobile sur l'ancienne pose.
   */
  async settledCamera(): Promise<CameraSnapshot> {
    const start = await this.page.evaluate(() => window.__PORTFOLIO_TEST__?.frames ?? 0)
    await expect
      .poll(() =>
        this.page.evaluate((from) => {
          const api = window.__PORTFOLIO_TEST__
          return api !== undefined && api.frames > from + 3 && api.camera.still
        }, start),
      )
      .toBe(true)
    return this.camera()
  }

  async selectedId(): Promise<ObjectId | null> {
    return this.page.evaluate(() => window.__PORTFOLIO_TEST__?.selectedId ?? null)
  }

  /** Centre écran d'un objet (sonde de dev uniquement). */
  async project(id: ObjectId): Promise<ScreenPoint | null> {
    return this.page.evaluate((target) => window.__PORTFOLIO_TEST__?.project(target) ?? null, id)
  }

  /** Objet interactif touché à ce point, null = clic dans le vide (sonde de dev uniquement). */
  async pick(point: ScreenPoint): Promise<ObjectId | null> {
    return this.page.evaluate((target) => window.__PORTFOLIO_TEST__?.pick(target) ?? null, point)
  }
}
