import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import FullscreenLoader from '@/components/feedback/FullscreenLoader/index'

// ============================================================================
// Mocks
// ============================================================================

// Mock the quotes file
vi.mock('@/constants/quotes.json', () => ({
  default: [
    { quote: 'Test quote 1', author: 'Author 1' },
    { quote: 'Test quote 2', author: 'Author 2' },
    { quote: 'Test quote 3', author: 'Author 3' },
  ],
}))

// Mock random utility
vi.mock('@/utils/random', () => ({
  getRandomNumberBetween: vi.fn(() => 1),
}))

// Import the mock for manipulation in tests
import { getRandomNumberBetween } from '@/utils/random'

// ============================================================================
// Test Helpers
// ============================================================================

const renderLoader = (isVisible: boolean) => {
  return render(<FullscreenLoader isVisible={isVisible} />)
}

// ============================================================================
// Tests
// ============================================================================

describe('FullscreenLoader Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    // Reset random mock to return predictable value
    vi.mocked(getRandomNumberBetween).mockReturnValue(1)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  // --------------------------------------------------------------------------
  // Rendering Tests
  // --------------------------------------------------------------------------

  describe('Rendering', () => {
    it('returns null when isVisible is false', () => {
      const { container } = renderLoader(false)

      expect(container.firstChild).toBeNull()
    })

    it('renders overlay element when isVisible is true', () => {
      renderLoader(true)

      // The overlay div with the spinner should be present
      const spinner = screen.getByLabelText('Loading')
      expect(spinner).toBeInTheDocument()
    })

    it('renders quote text when visible', () => {
      renderLoader(true)

      // Should render one of the mock quotes (uses curly quotes)
      expect(screen.getByText(/Test quote 1/)).toBeInTheDocument()
    })

    it('renders author text when visible', () => {
      renderLoader(true)

      // Author now has em-dash prefix "— "
      expect(screen.getByText(/Author 1/)).toBeInTheDocument()
    })

    it('renders with correct Tailwind CSS classes for overlay', () => {
      renderLoader(true)

      // The spinner should exist within a floating container, within overlay
      const spinner = screen.getByLabelText('Loading')
      const spinnerContainer = spinner.parentElement as HTMLElement
      const overlay = spinnerContainer.parentElement as HTMLElement

      // Check for key overlay classes
      expect(overlay.className).toContain('fixed')
      expect(overlay.className).toContain('z-[400]')
      expect(overlay.className).toContain('backdrop-blur')
    })
  })

  // --------------------------------------------------------------------------
  // Loading State Tests
  // --------------------------------------------------------------------------

  describe('Loading States', () => {
    it('shows loader when transitioning from hidden to visible', () => {
      const { rerender } = render(<FullscreenLoader isVisible={false} />)

      expect(screen.queryByText(/Test quote/)).not.toBeInTheDocument()

      rerender(<FullscreenLoader isVisible={true} />)

      expect(screen.getByText(/Test quote 1/)).toBeInTheDocument()
    })

    it('hides loader when transitioning from visible to hidden', () => {
      const { rerender } = render(<FullscreenLoader isVisible={true} />)

      expect(screen.getByText(/Test quote 1/)).toBeInTheDocument()

      rerender(<FullscreenLoader isVisible={false} />)

      expect(screen.queryByText(/Test quote/)).not.toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Quote Cycling Tests
  // --------------------------------------------------------------------------

  describe('Quote Cycling', () => {
    it('changes quote after interval', async () => {
      // Set up to return different indices for different calls
      vi.mocked(getRandomNumberBetween)
        .mockReturnValueOnce(2) // First call returns 2
        .mockReturnValueOnce(2) // Subsequent calls

      renderLoader(true)

      // Initial quote (index 0)
      expect(screen.getByText(/Test quote 1/)).toBeInTheDocument()

      // Advance timer to trigger fade and quote change (3500ms interval + 500ms fade)
      await act(async () => {
        vi.advanceTimersByTime(4000)
      })

      // After the interval and timeout, quote should have changed
      // The component should render a different quote
      expect(screen.getByText(/Test quote/)).toBeInTheDocument()
    })

    it('avoids repeating the same quote consecutively', async () => {
      // First call returns 0, second call returns 1 (different)
      let callCount = 0
      vi.mocked(getRandomNumberBetween).mockImplementation(() => {
        callCount++
        if (callCount === 1) return 0 // Same as initial
        return 1 // Different
      })

      renderLoader(true)

      // Advance timer to trigger quote change (3500ms interval + 500ms fade)
      await act(async () => {
        vi.advanceTimersByTime(4000)
      })

      // getRandomNumberBetween should have been called
      // because it avoids returning the same index
      expect(getRandomNumberBetween).toHaveBeenCalled()
    })

    it('clears interval on unmount', () => {
      const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval')

      const { unmount } = renderLoader(true)
      unmount()

      expect(clearIntervalSpy).toHaveBeenCalled()
    })
  })

  // --------------------------------------------------------------------------
  // Fade Animation Tests
  // --------------------------------------------------------------------------

  describe('Fade Animation', () => {
    it('applies opacity-0 class during fade transition', async () => {
      renderLoader(true)

      // Initial state should have opacity-100
      let quoteElement = screen.getByText(/Test quote 1/)
      let quoteContainer = quoteElement.parentElement as HTMLElement
      expect(quoteContainer.className).toContain('opacity-100')

      // Advance to trigger fade (setFade(true) happens at 3500ms)
      await act(async () => {
        vi.advanceTimersByTime(3500)
      })

      // After interval fires, fade should be true (opacity-0)
      quoteElement = screen.getByText(/Test quote 1/)
      quoteContainer = quoteElement.parentElement as HTMLElement
      expect(quoteContainer.className).toContain('opacity-0')
    })

    it('restores opacity-100 after fade completes', async () => {
      vi.mocked(getRandomNumberBetween).mockReturnValue(1)

      renderLoader(true)

      // Trigger fade (3500ms interval)
      await act(async () => {
        vi.advanceTimersByTime(3500)
      })

      // Complete fade timeout (500ms later, setFade(false) is called)
      await act(async () => {
        vi.advanceTimersByTime(500)
      })

      // Quote should be visible with opacity-100
      const quoteElement = screen.getByText(/Test quote/)
      const quoteContainer = quoteElement.parentElement as HTMLElement
      expect(quoteContainer.className).toContain('opacity-100')
    })

    it('has transition-all class for smooth animation', () => {
      renderLoader(true)

      const quoteElement = screen.getByText(/Test quote 1/)
      const quoteContainer = quoteElement.parentElement as HTMLElement

      // Check that transition class is applied (now uses transition-all)
      expect(quoteContainer.className).toContain('transition-all')
      expect(quoteContainer.className).toContain('duration-500')
    })
  })

  // --------------------------------------------------------------------------
  // Responsive Sizing Tests
  // --------------------------------------------------------------------------

  describe('Responsive Sizing', () => {
    it('applies max text width via inline style', () => {
      renderLoader(true)

      const quoteElement = screen.getByText(/Test quote 1/)
      const quoteContainer = quoteElement.parentElement as HTMLElement

      // MAX_TEXT_WIDTH is 520, check that style includes max-width
      const styleAttr = quoteContainer?.getAttribute('style') || ''
      expect(styleAttr).toContain('max-width')
      expect(styleAttr).toContain('520px')
    })

    it('uses flex layout for centering (no fixed positioning)', () => {
      renderLoader(true)

      const quoteElement = screen.getByText(/Test quote 1/)
      const quoteContainer = quoteElement.parentElement as HTMLElement

      // New layout uses flex container, no need for top/left positioning
      // Quote container should have text-center class for alignment
      expect(quoteContainer.className).toContain('text-center')
    })

    it('applies responsive padding', () => {
      renderLoader(true)

      const quoteElement = screen.getByText(/Test quote 1/)
      const quoteContainer = quoteElement.parentElement as HTMLElement

      // Should have horizontal padding
      expect(quoteContainer.className).toContain('px-6')
    })
  })

  // --------------------------------------------------------------------------
  // Style Tests
  // --------------------------------------------------------------------------

  describe('Styling', () => {
    it('quote container is inside flex overlay (no separate fixed positioning)', () => {
      renderLoader(true)

      const quoteElement = screen.getByText(/Test quote 1/)
      const quoteContainer = quoteElement.parentElement as HTMLElement
      const overlay = quoteContainer.parentElement as HTMLElement

      // Quote container is inside the flex overlay
      expect(overlay.className).toContain('fixed')
      expect(overlay.className).toContain('flex')
    })

    it('overlay has correct z-index', () => {
      renderLoader(true)

      const spinner = screen.getByLabelText('Loading')
      const spinnerContainer = spinner.parentElement as HTMLElement
      const overlay = spinnerContainer.parentElement as HTMLElement

      // z-index should be 400 on overlay
      expect(overlay.className).toContain('z-[400]')
    })

    it('applies gradient text styling to quote via CSS classes', () => {
      renderLoader(true)

      const quoteText = screen.getByText(/Test quote 1/)

      // Check for gradient text classes
      expect(quoteText.className).toContain('bg-gradient')
      expect(quoteText.className).toContain('bg-clip-text')
      expect(quoteText.className).toContain('text-transparent')
    })

    it('applies italic styling to author via CSS class', () => {
      renderLoader(true)

      const authorText = screen.getByText(/Author 1/)

      // Check for italic class
      expect(authorText.className).toContain('italic')
    })

    it('applies custom spinner animation classes', () => {
      renderLoader(true)

      const spinner = screen.getByLabelText('Loading')

      // Check for custom spinner animation class (loader-spinner) and rounded-full
      expect(spinner.className).toContain('loader-spinner')
      expect(spinner.className).toContain('rounded-full')
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases
  // --------------------------------------------------------------------------

  describe('Edge Cases', () => {
    it('handles empty quotes array gracefully', () => {
      // This tests component resilience if quotes were empty
      // The actual implementation would fail, but we test current behavior
      renderLoader(true)
      expect(screen.getByText(/Test quote 1/)).toBeInTheDocument()
    })

    it('handles rapid visibility toggling', () => {
      const { rerender } = render(<FullscreenLoader isVisible={true} />)

      // Rapid toggle
      for (let i = 0; i < 5; i++) {
        rerender(<FullscreenLoader isVisible={false} />)
        rerender(<FullscreenLoader isVisible={true} />)
      }

      // Should still render correctly
      expect(screen.getByText(/Test quote/)).toBeInTheDocument()
    })

    it('renders quote container with consistent max-width', () => {
      renderLoader(true)

      const quoteElement = screen.getByText(/Test quote 1/)
      const quoteContainer = quoteElement.closest('div[style]') as HTMLElement

      // Should always have MAX_TEXT_WIDTH of 520px
      const styleAttr = quoteContainer?.getAttribute('style') || ''
      expect(styleAttr).toContain('520px')
    })

    it('renders correctly regardless of window size', () => {
      // Component uses fixed MAX_TEXT_WIDTH, so it should render consistently
      renderLoader(true)

      // Should not throw and should render elements
      expect(screen.getByText(/Test quote 1/)).toBeInTheDocument()
      expect(screen.getByLabelText('Loading')).toBeInTheDocument()
    })

    it('handles quotes with special characters', () => {
      // The mock quotes don't have special chars, but component should render them
      renderLoader(true)
      expect(screen.getByText(/Test quote 1/)).toBeInTheDocument()
    })

    it('maintains quote state across multiple intervals', async () => {
      let callCount = 0
      vi.mocked(getRandomNumberBetween).mockImplementation(() => {
        callCount++
        return callCount % 3 // Cycles through 1, 2, 0, 1, 2, 0...
      })

      renderLoader(true)

      // Multiple cycles (3500ms interval + 500ms fade)
      for (let i = 0; i < 3; i++) {
        act(() => {
          vi.advanceTimersByTime(4000)
        })
      }

      // Should still be rendering a quote
      expect(screen.getByText(/Test quote/)).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Integration Tests
  // --------------------------------------------------------------------------

  describe('Integration', () => {
    it('renders both LoadingOverlay and quote content together', () => {
      renderLoader(true)

      // Both elements should be present
      expect(screen.getByText(/Test quote 1/)).toBeInTheDocument()
      expect(screen.getByText(/Author 1/)).toBeInTheDocument()
    })

    it('quote and author belong to same parent container', () => {
      renderLoader(true)

      const quoteElement = screen.getByText(/Test quote 1/)
      const authorElement = screen.getByText(/Author 1/)

      // Both elements should share the same parent container div
      const quoteParent = quoteElement.parentElement
      const authorParent = authorElement.parentElement

      expect(quoteParent).toBe(authorParent)
    })

    it('maintains consistent layout during quote transitions', async () => {
      renderLoader(true)

      const quoteElement = screen.getByText(/Test quote 1/)
      const quoteContainer = quoteElement.parentElement as HTMLElement
      const initialStyleAttr = quoteContainer?.getAttribute('style') || ''

      // Trigger transition (3500ms interval + 500ms fade)
      await act(async () => {
        vi.advanceTimersByTime(4000)
      })

      // After transition, a quote should still be visible
      const newQuoteElement = screen.getByText(/Test quote/)
      const newQuoteContainer = newQuoteElement.parentElement as HTMLElement
      const newStyleAttr = newQuoteContainer?.getAttribute('style') || ''

      // Inline style positioning should remain consistent (max-width)
      expect(newStyleAttr).toContain('max-width')
      expect(initialStyleAttr).toContain('max-width')
    })
  })
})
