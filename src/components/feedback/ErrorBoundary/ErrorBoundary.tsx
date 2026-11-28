import { Component } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { useTheme } from '@/contexts/ThemeContext'
import { IconAlertTriangle, IconRefresh } from '@tabler/icons-react'
import type {
  ErrorBoundaryProps,
  ErrorBoundaryState,
  ErrorFallbackProps,
  DerivedErrorState,
  ComponentErrorInfo,
} from './ErrorBoundary.types'

// ============================================================================
// ErrorFallback Component
// ============================================================================

/**
 * Fallback UI component displayed when an error is caught
 *
 * @param props - Component props
 * @returns Fallback UI element
 */
function ErrorFallback({
  error,
  resetError,
}: ErrorFallbackProps): ReactElement {
  const { colorScheme } = useTheme()
  const isDark: boolean = colorScheme === 'dark'

  return (
    <div
      className={`
        flex flex-col items-center justify-center
        min-h-screen p-6 sm:p-8 lg:p-12
        ${isDark ? 'bg-gray-900' : 'bg-gray-50'}
        transition-colors duration-200
      `}
    >
      <div className='flex flex-col items-center gap-4 sm:gap-6 max-w-md w-full'>
        <IconAlertTriangle
          size={80}
          stroke={1.5}
          className={`${isDark ? 'text-red-400' : 'text-red-600'} w-16 h-16 sm:w-20 sm:h-20`}
        />

        <h1
          className={`
            text-2xl sm:text-3xl lg:text-4xl font-bold text-center
            ${isDark ? 'text-gray-100' : 'text-gray-900'}
          `}
        >
          Oops! Something went wrong
        </h1>

        <p
          className={`
            text-sm sm:text-base text-center leading-relaxed max-w-sm
            ${isDark ? 'text-gray-400' : 'text-gray-600'}
          `}
        >
          We encountered an unexpected error. Please try refreshing the page. If
          the problem persists, contact support.
        </p>

        {import.meta.env.DEV && error && (
          <div
            className={`
              p-3 sm:p-4 rounded-lg w-full max-w-full overflow-auto
              ${isDark ? 'bg-gray-800' : 'bg-gray-100'}
            `}
          >
            <pre className='text-sm text-red-500 dark:text-red-400 m-0 whitespace-pre-wrap wrap-break-word'>
              {error.message}
            </pre>
            {error.stack && (
              <pre
                className={`
                  text-xs mt-2 m-0 whitespace-pre-wrap wrap-break-word
                  ${isDark ? 'text-gray-500' : 'text-gray-500'}
                `}
              >
                {error.stack}
              </pre>
            )}
          </div>
        )}

        <button
          onClick={resetError}
          className={`
            mt-4 sm:mt-6
            inline-flex items-center gap-2
            px-5 py-2.5 sm:px-6 sm:py-3
            text-sm sm:text-base font-medium
            text-white bg-blue-600 hover:bg-blue-700
            rounded-lg shadow-sm
            transition-colors duration-200
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
            ${isDark ? 'focus:ring-offset-gray-900' : 'focus:ring-offset-gray-50'}
          `}
        >
          <IconRefresh size={18} className='w-4 h-4 sm:w-5 sm:h-5' />
          Refresh Page
        </button>
      </div>
    </div>
  )
}

// ============================================================================
// ErrorBoundary Component
// ============================================================================

/**
 * Error Boundary class component that catches JavaScript errors
 * anywhere in its child component tree and displays a fallback UI
 *
 * @example
 * ```tsx
 * <ErrorBoundary>
 *   <App />
 * </ErrorBoundary>
 * ```
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  /**
   * Static lifecycle method called when an error is thrown
   * Updates state to show the fallback UI on next render
   *
   * @param error - The error that was thrown
   * @returns Partial state update with error information
   */
  static getDerivedStateFromError(error: Error): DerivedErrorState {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error }
  }

  /**
   * Lifecycle method called after an error has been caught
   * Used for logging errors to console or error reporting services
   *
   * @param error - The error that was thrown
   * @param errorInfo - Additional information about the error
   */
  componentDidCatch(error: Error, errorInfo: ComponentErrorInfo): void {
    // Log error to console in development
    console.error('ErrorBoundary caught an error:', error, errorInfo)

    // You can also log the error to an error reporting service here
    // e.g., Sentry, LogRocket, etc.
  }

  /**
   * Resets the error state and reloads the page
   */
  resetError = (): void => {
    this.setState({ hasError: false, error: null })
    window.location.reload()
  }

  /**
   * Renders the fallback UI if an error was caught, otherwise renders children
   *
   * @returns The component's rendered output
   */
  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <ErrorFallback error={this.state.error} resetError={this.resetError} />
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
