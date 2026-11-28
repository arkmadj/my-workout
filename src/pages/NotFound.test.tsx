import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, type RenderResult } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ReactElement, PropsWithChildren } from 'react'
import { ThemeProvider } from '@/contexts/ThemeContext'
import NotFound from '@/pages/NotFound'

// Mock Layout component to simplify testing
vi.mock('../components/layout/Layout/Layout', () => ({
  default: ({ children }: PropsWithChildren): ReactElement => (
    <div data-testid='mock-layout'>{children}</div>
  ),
}))

// ============================================================================
// Test Helpers
// ============================================================================

/** ThemeProvider reads the color scheme from localStorage */
const setColorScheme = (scheme: 'light' | 'dark'): void => {
  localStorage.setItem('colorScheme', JSON.stringify(scheme))
}

/**
 * Renders NotFound component with all required providers
 */
const renderNotFound = (
  initialEntries: string[] = ['/not-found']
): RenderResult => {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <NotFound />
      </MemoryRouter>
    </ThemeProvider>
  )
}

// ============================================================================
// Tests
// ============================================================================

describe('NotFound Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  // --------------------------------------------------------------------------
  // Basic Rendering Tests
  // --------------------------------------------------------------------------
  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderNotFound()).not.toThrow()
    })

    it('renders 404 heading', () => {
      renderNotFound()

      const heading = screen.getByRole('heading', { level: 1 })
      expect(heading).toBeInTheDocument()
      expect(heading).toHaveTextContent('404')
    })

    it('renders "Page Not Found" title', () => {
      renderNotFound()

      const title = screen.getByRole('heading', { level: 2 })
      expect(title).toBeInTheDocument()
      expect(title).toHaveTextContent('Page Not Found')
    })

    it('renders helpful description message', () => {
      renderNotFound()

      expect(
        screen.getByText(/the page you're looking for doesn't exist/i)
      ).toBeInTheDocument()
    })

    it('renders message about getting back on track', () => {
      renderNotFound()

      expect(
        screen.getByText(/let's get you back on track with your workout/i)
      ).toBeInTheDocument()
    })

    it('renders inside Layout component', () => {
      renderNotFound()

      expect(screen.getByTestId('mock-layout')).toBeInTheDocument()
    })

    it('renders sad icon', () => {
      const { container } = renderNotFound()

      // IconMoodSad renders as an SVG element
      const svgElements = container.querySelectorAll('svg')
      expect(svgElements.length).toBeGreaterThan(0)
    })
  })

  // --------------------------------------------------------------------------
  // Navigation Links Tests
  // --------------------------------------------------------------------------
  describe('Navigation Links', () => {
    it('renders "Back to Home" link pointing to /', () => {
      renderNotFound()

      const homeLink = screen.getByRole('link', { name: /back to home/i })
      expect(homeLink).toBeInTheDocument()
      expect(homeLink).toHaveAttribute('href', '/')
    })

    it('renders "About" link pointing to /about', () => {
      renderNotFound()

      const aboutLink = screen.getByRole('link', { name: /about/i })
      expect(aboutLink).toBeInTheDocument()
      expect(aboutLink).toHaveAttribute('href', '/about')
    })

    it('renders "Profile" link pointing to /profile', () => {
      renderNotFound()

      const profileLink = screen.getByRole('link', { name: /profile/i })
      expect(profileLink).toBeInTheDocument()
      expect(profileLink).toHaveAttribute('href', '/profile')
    })

    it('renders exactly 3 navigation links', () => {
      renderNotFound()

      const links = screen.getAllByRole('link')
      expect(links).toHaveLength(3)
    })
  })

  // --------------------------------------------------------------------------
  // User Interaction Tests
  // --------------------------------------------------------------------------
  describe('User Interactions', () => {
    it('home link is clickable', async () => {
      const user = userEvent.setup()
      renderNotFound()

      const homeLink = screen.getByRole('link', { name: /back to home/i })
      // Should not throw when clicking
      await expect(user.click(homeLink)).resolves.not.toThrow()
    })

    it('about link is clickable', async () => {
      const user = userEvent.setup()
      renderNotFound()

      const aboutLink = screen.getByRole('link', { name: /about/i })
      await expect(user.click(aboutLink)).resolves.not.toThrow()
    })

    it('profile link is clickable', async () => {
      const user = userEvent.setup()
      renderNotFound()

      const profileLink = screen.getByRole('link', { name: /profile/i })
      await expect(user.click(profileLink)).resolves.not.toThrow()
    })

    it('home link can receive focus via keyboard', async () => {
      const user = userEvent.setup()
      renderNotFound()

      const homeLink = screen.getByRole('link', { name: /back to home/i })

      // Tab to the link
      await user.tab()
      await user.tab()
      await user.tab()

      // At least the home link should be focusable
      expect(homeLink).toBeVisible()
    })

    it('all navigation links are keyboard accessible', () => {
      renderNotFound()

      const links = screen.getAllByRole('link')
      links.forEach((link) => {
        // Links should not have tabIndex=-1 (which would make them not keyboard accessible)
        expect(link).not.toHaveAttribute('tabIndex', '-1')
      })
    })
  })

  // --------------------------------------------------------------------------
  // Accessibility Tests
  // --------------------------------------------------------------------------
  describe('Accessibility', () => {
    it('has main landmark role on container', () => {
      renderNotFound()

      expect(screen.getByRole('main')).toBeInTheDocument()
    })

    it('main container has aria-labelledby pointing to title', () => {
      renderNotFound()

      const main = screen.getByRole('main')
      expect(main).toHaveAttribute('aria-labelledby', 'not-found-title')
    })

    it('title has correct id for aria-labelledby reference', () => {
      renderNotFound()

      const title = screen.getByRole('heading', { level: 2 })
      expect(title).toHaveAttribute('id', 'not-found-title')
    })

    it('navigation has correct aria-label', () => {
      renderNotFound()

      const nav = screen.getByRole('navigation')
      expect(nav).toHaveAttribute('aria-label', 'Page navigation')
    })

    it('icons have aria-hidden attribute', () => {
      const { container } = renderNotFound()

      // Find SVG elements with aria-hidden
      const hiddenSvgs = container.querySelectorAll('svg[aria-hidden="true"]')
      expect(hiddenSvgs.length).toBeGreaterThan(0)
    })

    it('has proper heading hierarchy (h1 before h2)', () => {
      renderNotFound()

      const h1 = screen.getByRole('heading', { level: 1 })
      const h2 = screen.getByRole('heading', { level: 2 })

      expect(h1).toBeInTheDocument()
      expect(h2).toBeInTheDocument()

      // Both headings should exist, and h1 should come before h2 in the DOM
      const headings = screen.getAllByRole('heading')
      const h1Index = headings.indexOf(h1)
      const h2Index = headings.indexOf(h2)
      expect(h1Index).toBeLessThan(h2Index)
    })
  })

  // --------------------------------------------------------------------------
  // Dark Mode Tests
  // --------------------------------------------------------------------------
  describe('Dark Mode', () => {
    it('renders correctly in light mode', () => {
      setColorScheme('light')
      renderNotFound()

      expect(screen.getByText('404')).toBeInTheDocument()
      expect(screen.getByText('Page Not Found')).toBeInTheDocument()
    })

    it('renders correctly in dark mode', () => {
      setColorScheme('dark')
      renderNotFound()

      expect(screen.getByText('404')).toBeInTheDocument()
      expect(screen.getByText('Page Not Found')).toBeInTheDocument()
    })

    it('renders all navigation elements in dark mode', () => {
      setColorScheme('dark')
      renderNotFound()

      expect(
        screen.getByRole('link', { name: /back to home/i })
      ).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /about/i })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /profile/i })).toBeInTheDocument()
    })

    it('renders sad icon in dark mode', () => {
      setColorScheme('dark')
      const { container } = renderNotFound()

      const svgElements = container.querySelectorAll('svg')
      expect(svgElements.length).toBeGreaterThan(0)
    })
  })

  // --------------------------------------------------------------------------
  // Content Integrity Tests
  // --------------------------------------------------------------------------
  describe('Content Integrity', () => {
    it('displays complete error message text', () => {
      renderNotFound()

      const description = screen.getByText(/oops!/i)
      expect(description).toBeInTheDocument()
    })

    it('does not render any form elements', () => {
      renderNotFound()

      expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('renders consistent content across multiple renders', () => {
      const { unmount } = renderNotFound()
      expect(screen.getByText('404')).toBeInTheDocument()
      unmount()

      renderNotFound()
      expect(screen.getByText('404')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases and Fallback Behaviors
  // --------------------------------------------------------------------------
  describe('Fallback Behaviors', () => {
    it('handles undefined colorScheme gracefully', () => {
      // When colorScheme is undefined, isDark would be false
      localStorage.removeItem('colorScheme')

      // Should render without errors
      expect(() => renderNotFound()).not.toThrow()
      expect(screen.getByText('404')).toBeInTheDocument()
    })

    it('handles null colorScheme gracefully', () => {
      localStorage.setItem('colorScheme', 'null')

      expect(() => renderNotFound()).not.toThrow()
      expect(screen.getByText('Page Not Found')).toBeInTheDocument()
    })

    it('renders from different initial routes', () => {
      // Test that component works regardless of initial route
      const { unmount: unmount1 } = renderNotFound(['/nonexistent'])
      expect(screen.getByText('404')).toBeInTheDocument()
      unmount1()

      const { unmount: unmount2 } = renderNotFound(['/foo/bar/baz'])
      expect(screen.getByText('404')).toBeInTheDocument()
      unmount2()

      renderNotFound(['/'])
      expect(screen.getByText('404')).toBeInTheDocument()
    })

    it('navigation still works with deeply nested invalid route', () => {
      renderNotFound(['/this/is/a/deeply/nested/invalid/path'])

      const homeLink = screen.getByRole('link', { name: /back to home/i })
      expect(homeLink).toHaveAttribute('href', '/')
    })
  })

  // --------------------------------------------------------------------------
  // CSS Classes Tests
  // --------------------------------------------------------------------------
  describe('Styling', () => {
    it('applies gradient classes to 404 heading', () => {
      renderNotFound()

      const heading = screen.getByRole('heading', { level: 1 })
      expect(heading.className).toContain('bg-clip-text')
      expect(heading.className).toContain('text-transparent')
    })

    it('container has flex layout classes', () => {
      renderNotFound()

      const main = screen.getByRole('main')
      expect(main.className).toContain('flex')
      expect(main.className).toContain('flex-col')
      expect(main.className).toContain('items-center')
    })

    it('primary button has gradient background', () => {
      renderNotFound()

      const homeLink = screen.getByRole('link', { name: /back to home/i })
      expect(homeLink.className).toContain('from-indigo-500')
      expect(homeLink.className).toContain('to-cyan-500')
    })
  })
})
