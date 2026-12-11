import { LANGUAGES, type Language } from '../i18n/languages'
import { content } from './content'
import type { Localized, PortfolioContent, Resolved } from './types'

const isLocalized = (value: unknown): value is Localized<unknown> => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const keys = Object.keys(value)
  return keys.length === LANGUAGES.length && LANGUAGES.every((lang) => keys.includes(lang))
}

/** Remplace récursivement chaque { fr, en } par la valeur de la langue demandée. */
export function resolveLocalized<T>(value: T, lang: Language): Resolved<T> {
  if (isLocalized(value)) return value[lang] as Resolved<T>
  if (Array.isArray(value)) {
    return value.map((item: unknown) => resolveLocalized(item, lang)) as Resolved<T>
  }
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, resolveLocalized(item, lang)]),
    ) as Resolved<T>
  }
  return value as Resolved<T>
}

export type ResolvedContent = Resolved<PortfolioContent>

/** Contenu pré-résolu pour chaque langue (calculé une fois au chargement). */
export const RESOLVED_CONTENT = Object.fromEntries(
  LANGUAGES.map((lang) => [lang, resolveLocalized(content, lang)]),
) as Readonly<Record<Language, ResolvedContent>>
