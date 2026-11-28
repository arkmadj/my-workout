import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from '@/contexts/ThemeContext'
import ErrorBoundary from './ErrorBoundary'

// Mock window.location.reload
const mockReload = vi.fn()
Object.defineProperty(window, 'location', {
  writable: true,
  value: { reload: mockReload },
})

// ============================================================================
// Test Components
// ============================================================================

/**
 * Component that throws an error for testing ErrorBoundary
 */
const ThrowingComponent = ({
  shouldThrow = true,
  errorMessage = 'Test error',
}) => {
  if (shouldThrow) {
    throw new Error(errorMessage)
  }
  return <div data-testid='child-content'>Normal Content</div>
}

/**
 * Component that works normally
 */
const NormalComponent = () => {
  return <div data-testid='normal-content'>Working Component</div>
}

// ============================================================================
// Test Helpers
// ============================================================================

const renderWithProviders = (component) => {
  return render(<ThemeProvider>{component}</ThemeProvider>)
}

// Suppress console.error during expected error tests
const suppressConsoleError = () => {
  const originalConsoleError = console.error
  beforeEach(() => {
    localStorage.clear()
    console.error = vi.fn()
  })
  afterEach(() => {
    console.error = originalConsoleError
  })
}

// ============================================================================
// Tests
// ============================================================================

describe('ErrorBoundary Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // --------------------------------------------------------------------------
  // Rendering Children Tests
  // --------------------------------------------------------------------------

  describe('Rendering Children', () => {
    it('renders children when there is no error', () => {
      renderWithProviders(
        <ErrorBoundary>
          <NormalComponent />
        </ErrorBoundary>
      )

      expect(screen.getByTestId('normal-content')).toBeInTheDocument()
      expect(screen.getByText('Working Component')).toBeInTheDocument()
    })

    it('renders multiple children correctly', () => {
      renderWithProviders(
        <ErrorBoundary>
          <div data-testid='child-1'>First</div>
          <div data-testid='child-2'>Second</div>
        </ErrorBoundary>
      )

      expect(screen.getByTestId('child-1')).toBeInTheDocument()
      expect(screen.getByTestId('child-2')).toBeInTheDocument()
    })

    it('renders nested components correctly', () => {
      renderWithProviders(
        <ErrorBoundary>
          <div>
            <span data-testid='nested-child'>Nested Content</span>
          </div>
        </ErrorBoundary>
      )

      expect(screen.getByTestId('nested-child')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Error Catching Tests
  // --------------------------------------------------------------------------

  describe('Error Catching', () => {
    suppressConsoleError()

    it('catches errors thrown by child components', () => {
      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      // Should show fallback UI instead of crashing
      expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument()
    })

    it('logs error to console when error is caught', () => {
      const consoleSpy = vi.spyOn(console, 'error')

      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} errorMessage='Logged error' />
        </ErrorBoundary>
      )

      expect(consoleSpy).toHaveBeenCalled()
      // Check that the error message was included in the log
      const errorCalls = consoleSpy.mock.calls
      const hasErrorLog = errorCalls.some(
        (call) => call[0] === 'ErrorBoundary caught an error:'
      )
      expect(hasErrorLog).toBe(true)
    })

    it('catches deeply nested errors', () => {
      const DeepErrorComponent = () => (
        <div>
          <div>
            <ThrowingComponent shouldThrow={true} />
          </div>
        </div>
      )

      renderWithProviders(
        <ErrorBoundary>
          <DeepErrorComponent />
        </ErrorBoundary>
      )

      expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Fallback UI Tests
  // --------------------------------------------------------------------------

  describe('Fallback UI', () => {
    suppressConsoleError()

    it('displays error title', () => {
      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'Oops! Something went wrong'
      )
    })

    it('displays helpful error description', () => {
      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      expect(
        screen.getByText(/We encountered an unexpected error/i)
      ).toBeInTheDocument()
      expect(
        screen.getByText(/Please try refreshing the page/i)
      ).toBeInTheDocument()
    })

    it('displays refresh button', () => {
      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      expect(
        screen.getByRole('button', { name: /Refresh Page/i })
      ).toBeInTheDocument()
    })

    it('displays alert icon', () => {
      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      // Tabler icons use SVG elements
      const svg = document.querySelector('svg')
      expect(svg).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Reset Functionality Tests
  // --------------------------------------------------------------------------

  describe('Reset Functionality', () => {
    suppressConsoleError()

    it('calls window.location.reload when refresh button is clicked', async () => {
      const user = userEvent.setup()

      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      const refreshButton = screen.getByRole('button', {
        name: /Refresh Page/i,
      })
      await user.click(refreshButton)

      expect(mockReload).toHaveBeenCalledTimes(1)
    })

    it('resets error state when resetError is called', async () => {
      const user = userEvent.setup()

      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      // Verify we're in error state
      expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument()

      const refreshButton = screen.getByRole('button', {
        name: /Refresh Page/i,
      })
      await user.click(refreshButton)

      // reload is called which would clear the state
      expect(mockReload).toHaveBeenCalled()
    })
  })

  // --------------------------------------------------------------------------
  // Color Scheme Tests
  // --------------------------------------------------------------------------

  describe('Color Scheme / Theme', () => {
    suppressConsoleError()

    it('applies light mode styles when colorScheme is light', () => {
      const { container } = renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      // The outermost div should have the background class
      const outerDiv = container.querySelector('div[class*="min-h-screen"]')
      expect(outerDiv?.className).toContain('bg-gray-50')
    })

    it('applies dark mode styles when colorScheme is dark', () => {
      localStorage.setItem('colorScheme', JSON.stringify('dark'))
      const { container } = renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      // The outermost div should have the background class
      const outerDiv = container.querySelector('div[class*="min-h-screen"]')
      expect(outerDiv?.className).toContain('bg-gray-900')
    })
  })

  // --------------------------------------------------------------------------
  // Development Mode Error Details Tests
  // --------------------------------------------------------------------------

  describe('Development Mode Error Details', () => {
    suppressConsoleError()

    afterEach(() => {
      vi.unstubAllEnvs()
    })

    it('shows error message in development mode', () => {
      vi.stubEnv('DEV', true)

      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent
            shouldThrow={true}
            errorMessage='Detailed test error'
          />
        </ErrorBoundary>
      )

      expect(screen.getByText('Detailed test error')).toBeInTheDocument()
    })

    it('hides error details in production mode', () => {
      vi.stubEnv('DEV', false)

      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} errorMessage='Secret error' />
        </ErrorBoundary>
      )

      // The error message should not be visible in production
      expect(screen.queryByText('Secret error')).not.toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases
  // --------------------------------------------------------------------------

  describe('Edge Cases', () => {
    suppressConsoleError()

    it('handles null children gracefully', () => {
      renderWithProviders(<ErrorBoundary>{null}</ErrorBoundary>)

      // Should not crash, no error should be shown
      expect(
        screen.queryByText('Oops! Something went wrong')
      ).not.toBeInTheDocument()
    })

    it('handles undefined children gracefully', () => {
      renderWithProviders(<ErrorBoundary>{undefined}</ErrorBoundary>)

      // Should not crash, no error should be shown
      expect(
        screen.queryByText('Oops! Something went wrong')
      ).not.toBeInTheDocument()
    })

    it('handles error with empty message', () => {
      const EmptyErrorComponent = () => {
        throw new Error('')
      }

      renderWithProviders(
        <ErrorBoundary>
          <EmptyErrorComponent />
        </ErrorBoundary>
      )

      // Should still show fallback UI
      expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument()
    })

    it('handles error with long message', () => {
      const longMessage = 'A'.repeat(500)
      const LongErrorComponent = () => {
        throw new Error(longMessage)
      }

      vi.stubEnv('DEV', true)

      renderWithProviders(
        <ErrorBoundary>
          <LongErrorComponent />
        </ErrorBoundary>
      )

      expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument()
      expect(screen.getByText(longMessage)).toBeInTheDocument()
    })

    it('handles error with special characters in message', () => {
      const specialMessage = '<script>alert("xss")</script>'
      const SpecialErrorComponent = () => {
        throw new Error(specialMessage)
      }

      vi.stubEnv('DEV', true)

      renderWithProviders(
        <ErrorBoundary>
          <SpecialErrorComponent />
        </ErrorBoundary>
      )

      // Should be escaped, not executed
      expect(screen.getByText(specialMessage)).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Accessibility Tests
  // --------------------------------------------------------------------------

  describe('Accessibility', () => {
    suppressConsoleError()

    it('refresh button is focusable', () => {
      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      const refreshButton = screen.getByRole('button', {
        name: /Refresh Page/i,
      })
      expect(refreshButton).not.toHaveAttribute('tabindex', '-1')
    })

    it('refresh button is keyboard accessible', async () => {
      const user = userEvent.setup()

      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      const refreshButton = screen.getByRole('button', {
        name: /Refresh Page/i,
      })
      refreshButton.focus()
      await user.keyboard('{Enter}')

      expect(mockReload).toHaveBeenCalled()
    })

    it('heading has correct hierarchy', () => {
      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      const heading = screen.getByRole('heading', { level: 1 })
      expect(heading).toHaveTextContent('Oops! Something went wrong')
    })
  })

  // --------------------------------------------------------------------------
  // State Management Tests
  // --------------------------------------------------------------------------

  describe('State Management', () => {
    suppressConsoleError()

    it('maintains error state correctly', () => {
      renderWithProviders(
        <ErrorBoundary>
          <ThrowingComponent shouldThrow={true} />
        </ErrorBoundary>
      )

      // Error state should persist in the fallback UI
      expect(screen.getByText('Oops! Something went wrong')).toBeInTheDocument()

      // Multiple queries should still show fallback
      expect(screen.queryByTestId('child-content')).not.toBeInTheDocument()
    })

    it('initial state has no error', () => {
      renderWithProviders(
        <ErrorBoundary>
          <NormalComponent />
        </ErrorBoundary>
      )

      expect(
        screen.queryByText('Oops! Something went wrong')
      ).not.toBeInTheDocument()
      expect(screen.getByTestId('normal-content')).toBeInTheDocument()
    })
  })
})
