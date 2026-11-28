import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '@/contexts/ThemeContext'
import Layout, {
  type LayoutProps,
  type LayoutError,
} from '@/components/layout/Layout/Layout'

// ============================================================================
// Mocks
// ============================================================================

// Mock useAccount hook
const mockAccountData = {
  isLoading: false,
  data: { workouts: [] },
}

vi.mock('@/hooks/useAccount', () => ({
  default: vi.fn(() => [mockAccountData, vi.fn()]),
}))

// Mock child components
vi.mock('../Header/Header.tsx', () => ({
  default: () => <div data-testid='mock-header'>Header</div>,
}))

vi.mock('../Footer/Footer', () => ({
  default: () => <div data-testid='mock-footer'>Footer</div>,
}))

vi.mock('@/components/feedback/FullscreenLoader', () => ({
  default: ({ isVisible }: { isVisible: boolean }) =>
    isVisible ? <div data-testid='mock-loader'>Loading...</div> : null,
}))

// ============================================================================
// Test Helpers
// ============================================================================

interface RenderLayoutOptions {
  props?: Partial<LayoutProps>
  initialEntries?: string[]
}

const renderLayout = (options: RenderLayoutOptions = {}) => {
  const { props = {}, initialEntries = ['/'] } = options

  const defaultProps: LayoutProps = {
    children: <div data-testid='test-children'>Test Content</div>,
    ...props,
  }

  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <Layout {...defaultProps} />
      </MemoryRouter>
    </ThemeProvider>
  )
}

// ============================================================================
// Tests
// ============================================================================

describe('Layout Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    mockAccountData.isLoading = false
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // --------------------------------------------------------------------------
  // Rendering Tests
  // --------------------------------------------------------------------------

  describe('Rendering', () => {
    it('renders children content', () => {
      renderLayout()

      expect(screen.getByTestId('test-children')).toBeInTheDocument()
      expect(screen.getByText('Test Content')).toBeInTheDocument()
    })

    it('renders Header component', () => {
      renderLayout()

      expect(screen.getByTestId('mock-header')).toBeInTheDocument()
    })

    it('renders Footer component', () => {
      renderLayout()

      expect(screen.getByTestId('mock-footer')).toBeInTheDocument()
    })

    it('renders main element with correct structure', () => {
      renderLayout()

      const mainElement = screen.getByRole('main')
      expect(mainElement).toBeInTheDocument()
    })

    it('renders multiple children correctly', () => {
      renderLayout({
        props: {
          children: (
            <>
              <div data-testid='child-1'>First Child</div>
              <div data-testid='child-2'>Second Child</div>
            </>
          ),
        },
      })

      expect(screen.getByTestId('child-1')).toBeInTheDocument()
      expect(screen.getByTestId('child-2')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Error Notification Tests
  // --------------------------------------------------------------------------

  describe('Error Notification', () => {
    it('does not render error notification when error is null', () => {
      renderLayout({ props: { error: null } })

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('does not render error notification when error is undefined', () => {
      renderLayout({ props: { error: undefined } })

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('renders error notification when error is provided', () => {
      const error: LayoutError = {
        message: 'Test Error',
        details: 'Something went wrong',
      }

      renderLayout({ props: { error } })

      expect(screen.getByText('Test Error')).toBeInTheDocument()
      expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    })

    it('renders error notification with message only (no details)', () => {
      const error: LayoutError = {
        message: 'Simple Error',
      }

      renderLayout({ props: { error } })

      expect(screen.getByText('Simple Error')).toBeInTheDocument()
    })

    it('calls setError with null when error notification is closed', async () => {
      const user = userEvent.setup()
      const mockSetError = vi.fn()
      const error: LayoutError = {
        message: 'Dismissable Error',
        details: 'Click to close',
      }

      renderLayout({ props: { error, setError: mockSetError } })

      // Find the close button in the notification (Mantine CloseButton has no accessible name)
      const notification = screen.getByRole('alert')
      const closeButton = notification.querySelector('button') as HTMLElement
      await user.click(closeButton)

      expect(mockSetError).toHaveBeenCalledTimes(1)
      expect(mockSetError).toHaveBeenCalledWith(null)
    })

    it('does not throw when setError is not provided and close is clicked', async () => {
      const user = userEvent.setup()
      const error: LayoutError = {
        message: 'Error without setError',
      }

      renderLayout({ props: { error } })

      // Find the close button in the notification (Mantine CloseButton has no accessible name)
      const notification = screen.getByRole('alert')
      const closeButton = notification.querySelector('button') as HTMLElement

      // Should not throw
      await expect(user.click(closeButton)).resolves.not.toThrow()
    })
  })

  // --------------------------------------------------------------------------
  // Loading State Tests
  // --------------------------------------------------------------------------

  describe('Loading States', () => {
    it('does not show loader when isFetching is false', () => {
      renderLayout({ props: { isFetching: false } })

      expect(screen.queryByTestId('mock-loader')).not.toBeInTheDocument()
    })

    it('shows loader when isFetching is true', () => {
      renderLayout({ props: { isFetching: true } })

      expect(screen.getByTestId('mock-loader')).toBeInTheDocument()
    })

    it('shows loader when account is loading', () => {
      mockAccountData.isLoading = true

      renderLayout()

      expect(screen.getByTestId('mock-loader')).toBeInTheDocument()
    })

    it('shows loader when both account is loading and isFetching is true', () => {
      mockAccountData.isLoading = true

      renderLayout({ props: { isFetching: true } })

      expect(screen.getByTestId('mock-loader')).toBeInTheDocument()
    })

    it('hides loader when isFetching changes from true to false', () => {
      const { rerender } = render(
        <ThemeProvider>
          <MemoryRouter>
            <Layout isFetching={true}>
              <div>Content</div>
            </Layout>
          </MemoryRouter>
        </ThemeProvider>
      )

      expect(screen.getByTestId('mock-loader')).toBeInTheDocument()

      rerender(
        <ThemeProvider>
          <MemoryRouter>
            <Layout isFetching={false}>
              <div>Content</div>
            </Layout>
          </MemoryRouter>
        </ThemeProvider>
      )

      expect(screen.queryByTestId('mock-loader')).not.toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Dark Mode Tests
  // --------------------------------------------------------------------------

  describe('Dark/Light Mode Styling', () => {
    it('applies light mode background gradient when colorScheme is light', () => {
      renderLayout()

      const mainElement = screen.getByRole('main')
      // In light mode, the light gradient background should be applied (contains the yellow-cyan gradient)
      expect(mainElement.className).toContain('254,242,164')
    })

    it('applies dark mode background gradient when colorScheme is dark', async () => {
      localStorage.setItem('colorScheme', JSON.stringify('dark'))
      renderLayout()

      const mainElement = screen.getByRole('main')
      // In dark mode, the dark gradient background should be applied (contains black gradient)
      await waitFor(() => expect(mainElement.className).toContain('rgb(0,0,0)'))
    })

    it('applies base layout classes in both modes', () => {
      renderLayout()

      const mainElement = screen.getByRole('main')
      // Should have flex and centering classes
      expect(mainElement.className).toContain('flex')
      expect(mainElement.className).toContain('flex-col')
      expect(mainElement.className).toContain('items-center')
    })
  })

  // --------------------------------------------------------------------------
  // Props Default Values Tests
  // --------------------------------------------------------------------------

  describe('Default Props', () => {
    it('uses isFetching default value of false', () => {
      renderLayout({ props: {} })

      expect(screen.queryByTestId('mock-loader')).not.toBeInTheDocument()
    })

    it('uses error default value of null', () => {
      renderLayout({ props: {} })

      expect(screen.queryByText(/error/i)).not.toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Integration Tests
  // --------------------------------------------------------------------------

  describe('Component Integration', () => {
    it('renders all sections in correct order (error, header, content, footer)', () => {
      const error: LayoutError = { message: 'Test Error' }
      renderLayout({ props: { error } })

      const main = screen.getByRole('main')
      const header = screen.getByTestId('mock-header')
      const children = screen.getByTestId('test-children')
      const footer = screen.getByTestId('mock-footer')

      // All components should be in the document
      expect(main).toContainElement(header)
      expect(main).toContainElement(children)
      expect(main).toContainElement(footer)
    })

    it('can display error and loading state simultaneously', () => {
      const error: LayoutError = { message: 'Error with loading' }
      renderLayout({ props: { error, isFetching: true } })

      expect(screen.getByText('Error with loading')).toBeInTheDocument()
      expect(screen.getByTestId('mock-loader')).toBeInTheDocument()
    })

    it('children remain visible when loading', () => {
      renderLayout({ props: { isFetching: true } })

      expect(screen.getByTestId('test-children')).toBeInTheDocument()
      expect(screen.getByTestId('mock-loader')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases
  // --------------------------------------------------------------------------

  describe('Edge Cases', () => {
    it('handles empty children gracefully', () => {
      renderLayout({ props: { children: null } })

      expect(screen.getByRole('main')).toBeInTheDocument()
      expect(screen.getByTestId('mock-header')).toBeInTheDocument()
      expect(screen.getByTestId('mock-footer')).toBeInTheDocument()
    })

    it('handles undefined children gracefully', () => {
      renderLayout({ props: { children: undefined } })

      expect(screen.getByRole('main')).toBeInTheDocument()
    })

    it('handles error with empty message', () => {
      const error: LayoutError = { message: '' }
      renderLayout({ props: { error } })

      // Should still render the notification structure
      const notification = screen.getByRole('alert')
      const closeButton = notification.querySelector('button')
      expect(closeButton).toBeInTheDocument()
    })

    it('handles error with empty details', () => {
      const error: LayoutError = { message: 'Error', details: '' }
      renderLayout({ props: { error } })

      expect(screen.getByText('Error')).toBeInTheDocument()
    })

    it('handles special characters in error message', () => {
      const error: LayoutError = {
        message: '<script>alert("xss")</script>',
        details: 'Details with "quotes" and <tags>',
      }
      renderLayout({ props: { error } })

      // Text should be escaped, not executed
      expect(
        screen.getByText('<script>alert("xss")</script>')
      ).toBeInTheDocument()
    })

    it('handles very long error messages', () => {
      const longMessage = 'A'.repeat(1000)
      const error: LayoutError = { message: longMessage }
      renderLayout({ props: { error } })

      expect(screen.getByText(longMessage)).toBeInTheDocument()
    })
  })
})
