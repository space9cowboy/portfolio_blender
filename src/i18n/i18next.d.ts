import 'i18next'
import type { ResolvedContent } from '../content/resolve'

// Clés de traduction typées : t('theme.toNight') est vérifié à la compilation.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: { translation: ResolvedContent['ui'] }
  }
}
