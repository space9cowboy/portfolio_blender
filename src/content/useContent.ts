import { useAppStore } from '../store/useAppStore'
import { RESOLVED_CONTENT, type ResolvedContent } from './resolve'

/** Contenu du portfolio dans la langue courante. */
export function useContent(): ResolvedContent {
  const language = useAppStore((state) => state.language)
  return RESOLVED_CONTENT[language]
}
