import { Component, type ErrorInfo, type ReactNode } from "react"
import { ErrorState } from "./ErrorState"

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

/** Route-level error boundary so a failing page never blanks the whole shell. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Page crashed", error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <ErrorState
          title="This page failed to load"
          description="An unexpected error occurred while rendering this view."
          onRetry={() => this.setState({ error: null })}
        />
      )
    }
    return this.props.children
  }
}
