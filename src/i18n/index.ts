import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { RESOLVED_CONTENT } from '../content/resolve'
import { useAppStore } from '../store/useAppStore'
import { FALLBACK_LANGUAGE, LANGUAGES, type Language } from './languages'

/**
 * i18next ne connaît que les chaînes d'interface (content.ui), construites depuis content.ts.
 * La langue active est pilotée par le store (persisté) : on synchronise i18next et <html lang>.
 */
const resources = Object.fromEntries(
  LANGUAGES.map((lang) => [lang, { translation: RESOLVED_CONTENT[lang].ui }]),
)

void i18n.use(initReactI18next).init({
  resources,
  lng: useAppStore.getState().language,
  fallbackLng: FALLBACK_LANGUAGE,
  supportedLngs: LANGUAGES,
  interpolation: { escapeValue: false }, // React échappe déjà
})

function applyLanguage(language: Language) {
  document.documentElement.lang = language
  const meta = RESOLVED_CONTENT[language].meta
  document.title = meta.siteTitle
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
}

applyLanguage(useAppStore.getState().language)
useAppStore.subscribe((state, previous) => {
  if (state.language === previous.language) return
  void i18n.changeLanguage(state.language)
  applyLanguage(state.language)
})

export default i18n
