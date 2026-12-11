import type { ObjectId, SectionId } from '../config/objects'
import type { Language } from '../i18n/languages'

/**
 * Valeur traduite : une entrée obligatoire par langue de LANGUAGES.
 * Oublier une traduction (ou ajouter une langue sans la remplir) = erreur de compilation.
 */
export type Localized<T = string> = Readonly<Record<Language, T>>

export interface Link {
  label: Localized
  url: string
}

export interface ImageRef {
  /** Chemin dans public/ (ex. /images/projet.webp) ou URL absolue. */
  src: string
  alt: Localized
}

export interface Project {
  id: string
  title: Localized
  description: Localized
  stack: readonly string[]
  year?: number
  links: readonly Link[]
  images: readonly ImageRef[]
}

export interface SkillCategory {
  id: string
  label: Localized
  items: readonly string[]
}

export interface Hobby {
  /** Doit correspondre à l'`anchor` défini dans objects.ts pour mettre l'élément en avant. */
  id: string
  title: Localized
  description: Localized
}

export interface Social {
  id: string
  label: string
  url: string
}

/** Chaînes d'interface (passées à i18next). */
export interface UiStrings {
  back: Localized
  close: Localized
  hint: Localized
  hintTouch: Localized
  loading: Localized
  openSection: Localized
  skipToContent: Localized
  theme: { toDay: Localized; toNight: Localized }
  language: { label: Localized }
  projects: { stack: Localized; links: Localized }
  contact: { emailLabel: Localized; socialsLabel: Localized }
  webglError: Localized
}

export interface PortfolioContent {
  meta: { siteTitle: Localized; description: Localized }
  ui: UiStrings
  profile: {
    name: string
    title: Localized
    /** Paragraphes de la bio. */
    bio: Localized<readonly string[]>
    location: Localized
  }
  sections: Readonly<Record<SectionId, { title: Localized }>>
  /** Libellé affiché au survol de chaque objet. */
  objects: Readonly<Record<ObjectId, { label: Localized }>>
  skills: readonly SkillCategory[]
  projects: readonly Project[]
  hobbies: readonly Hobby[]
  contact: {
    intro: Localized
    email: string
    socials: readonly Social[]
  }
}

/** Contenu « résolu » pour une langue : chaque Localized<T> devient T. */
export type Resolved<T> =
  T extends Localized<infer U>
    ? U
    : T extends readonly (infer Item)[]
      ? readonly Resolved<Item>[]
      : T extends object
        ? { readonly [K in keyof T]: Resolved<T[K]> }
        : T
