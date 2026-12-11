import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  fallback: ReactNode
  /** Contexte affiché dans la console en cas d'erreur. */
  label?: string
  children: ReactNode
}

interface State {
  failed: boolean
}

/** Affiche `fallback` si un enfant lève une erreur (ex. GLB corrompu). */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`[${this.props.label ?? 'ErrorBoundary'}]`, error, info.componentStack)
  }

  override render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
