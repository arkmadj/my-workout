import type { ReactNode, ErrorInfo } from 'react'

// ============================================================================
// ErrorFallback Component Types
// ============================================================================

/**
 * Props for the ErrorFallback component
 */
export interface ErrorFallbackProps {
  /** The error object caught by the ErrorBoundary */
  error: Error | null
  /** Callback function to reset the error state and reload the page */
  resetError: () => void
}

// ============================================================================
// ErrorBoundary Component Types
// ============================================================================

/**
 * Props for the ErrorBoundary component
 */
export interface ErrorBoundaryProps {
  /** Child components to be rendered when no error occurs */
  children: ReactNode
}

/**
 * State for the ErrorBoundary component
 */
export interface ErrorBoundaryState {
  /** Whether an error has been caught */
  hasError: boolean
  /** The error object that was caught, or null if no error */
  error: Error | null
}

// ============================================================================
// React Lifecycle Types
// ============================================================================

/**
 * Type for getDerivedStateFromError return value
 * Represents the partial state update when an error is caught
 */
export type DerivedErrorState = Pick<ErrorBoundaryState, 'hasError' | 'error'>

/**
 * Type alias for React's ErrorInfo used in componentDidCatch
 */
export type ComponentErrorInfo = ErrorInfo
