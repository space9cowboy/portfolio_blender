import { useTranslation } from 'react-i18next'
import { LANGUAGE_NAMES, LANGUAGES } from '../i18n/languages'
import { useAppStore } from '../store/useAppStore'

export function LanguageSwitcher() {
  const { t } = useTranslation()
  const language = useAppStore((state) => state.language)
  const setLanguage = useAppStore((state) => state.setLanguage)

  return (
    <div
      className="segmented"
      role="group"
      aria-label={t('language.label')}
      data-testid="language-switcher"
      data-language={language}
    >
      {LANGUAGES.map((lang) => (
        <button
          key={lang}
          type="button"
          className="segmented__item"
          data-testid={`language-${lang}`}
          aria-pressed={lang === language}
          lang={lang}
          title={LANGUAGE_NAMES[lang]}
          onClick={() => {
            setLanguage(lang)
          }}
        >
          {lang.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
