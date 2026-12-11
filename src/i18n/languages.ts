export const LANGUAGES = ['fr', 'en'] as const
export type Language = (typeof LANGUAGES)[number]

/** Langue utilisée si le navigateur n'en propose aucune supportée. */
export const FALLBACK_LANGUAGE: Language = 'en'

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value)

/** Première langue supportée parmi celles du navigateur (fr-FR → fr). */
export function detectBrowserLanguage(): Language {
  const candidates = typeof navigator === 'undefined' ? [] : [...navigator.languages]
  for (const tag of candidates) {
    const base = tag.toLowerCase().split('-')[0]
    if (isLanguage(base)) return base
  }
  return FALLBACK_LANGUAGE
}

/** Nom de chaque langue dans sa propre langue (pour le sélecteur). */
export const LANGUAGE_NAMES: Readonly<Record<Language, string>> = {
  fr: 'Français',
  en: 'English',
}
