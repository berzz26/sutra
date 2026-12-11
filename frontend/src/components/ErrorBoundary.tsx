import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

/**
 * Top-level error boundary. Catches render errors and displays a generic
 * recovery UI without exposing internal error stack traces to the user.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Keep client console clean of structured error details in production UI.
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="error-boundary">
          <span className="error-code">500</span>
          <h1>Something went wrong</h1>
          <p>An unexpected error interrupted this view. Reload the page to continue.</p>
          <button type="button" className="ui-button button-primary button-md" onClick={() => window.location.assign('/')}>
            Return to search
          </button>
        </main>
      )
    }
    return this.props.children
  }
}
