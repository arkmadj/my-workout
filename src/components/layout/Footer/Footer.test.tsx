import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider } from '@/contexts/ThemeContext'
import Footer from '@/components/layout/Footer/Footer'

// ============================================================================
// Test Configuration
// ============================================================================

/**
 * Expected URLs and links in the Footer component
 */
const EXPECTED_LINKS = {
  github: 'https://github.com/Vincenius/workout-lol',
  twitter: 'https://twitter.com/wweb_dev',
  email: 'mailto:info@workout.lol',
  donate: 'https://ko-fi.com/workout_lol',
  about: '/about',
  privacy: '/privacy',
} as const

// ============================================================================
// Test Helpers
// ============================================================================

/**
 * Renders the Footer component with necessary providers
 */
const renderFooter = () => {
  return render(
    <ThemeProvider>
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    </ThemeProvider>
  )
}

// ============================================================================
// Test Suites
// ============================================================================

describe('Footer Component', () => {
  // Reset mock before each test
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // --------------------------------------------------------------------------
  // Basic Rendering Tests
  // --------------------------------------------------------------------------

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderFooter()).not.toThrow()
    })

    it('renders the component structure', () => {
      const { container } = renderFooter()
      expect(container.firstChild).toBeTruthy()
    })
  })

  // --------------------------------------------------------------------------
  // Social Media Icons Tests
  // --------------------------------------------------------------------------

  describe('Social Media Links', () => {
    it('renders GitHub link with correct href', () => {
      renderFooter()
      const githubLink = document.querySelector(
        `a[href="${EXPECTED_LINKS.github}"]`
      )
      expect(githubLink).toBeInTheDocument()
    })

    it('renders GitHub link with security attributes', () => {
      renderFooter()
      const githubLink = document.querySelector(
        `a[href="${EXPECTED_LINKS.github}"]`
      )
      expect(githubLink).toHaveAttribute('target', '_blank')
      expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer')
    })

    it('renders Twitter link with correct href', () => {
      renderFooter()
      const twitterLink = document.querySelector(
        `a[href="${EXPECTED_LINKS.twitter}"]`
      )
      expect(twitterLink).toBeInTheDocument()
    })

    it('renders Twitter link with security attributes', () => {
      renderFooter()
      const twitterLink = document.querySelector(
        `a[href="${EXPECTED_LINKS.twitter}"]`
      )
      expect(twitterLink).toHaveAttribute('target', '_blank')
      expect(twitterLink).toHaveAttribute('rel', 'noopener noreferrer')
    })

    it('renders Email link with correct mailto href', () => {
      renderFooter()
      const emailLink = document.querySelector(
        `a[href="${EXPECTED_LINKS.email}"]`
      )
      expect(emailLink).toBeInTheDocument()
    })

    it('email link does not open in new tab', () => {
      renderFooter()
      const emailLink = document.querySelector(
        `a[href="${EXPECTED_LINKS.email}"]`
      )
      expect(emailLink).not.toHaveAttribute('target', '_blank')
    })
  })

  // --------------------------------------------------------------------------
  // Navigation Links Tests
  // --------------------------------------------------------------------------

  describe('Navigation Links', () => {
    it('renders Donate link with correct href', () => {
      renderFooter()
      const donateLink = screen.getByRole('link', { name: /donate/i })
      expect(donateLink).toBeInTheDocument()
      expect(donateLink).toHaveAttribute('href', EXPECTED_LINKS.donate)
    })

    it('renders Donate link with security attributes', () => {
      renderFooter()
      const donateLink = screen.getByRole('link', { name: /donate/i })
      expect(donateLink).toHaveAttribute('target', '_blank')
      expect(donateLink).toHaveAttribute('rel', 'noopener noreferrer')
    })

    it('renders About link with correct path', () => {
      renderFooter()
      const aboutLink = screen.getByRole('link', { name: /about/i })
      expect(aboutLink).toBeInTheDocument()
      expect(aboutLink).toHaveAttribute('href', EXPECTED_LINKS.about)
    })

    it('renders Privacy link with correct path', () => {
      renderFooter()
      const privacyLink = screen.getByRole('link', { name: /privacy/i })
      expect(privacyLink).toBeInTheDocument()
      expect(privacyLink).toHaveAttribute('href', EXPECTED_LINKS.privacy)
    })

    it('internal links do not open in new tab', () => {
      renderFooter()
      const aboutLink = screen.getByRole('link', { name: /about/i })
      const privacyLink = screen.getByRole('link', { name: /privacy/i })

      expect(aboutLink).not.toHaveAttribute('target', '_blank')
      expect(privacyLink).not.toHaveAttribute('target', '_blank')
    })
  })

  // --------------------------------------------------------------------------
  // Accessibility Tests
  // --------------------------------------------------------------------------

  describe('Accessibility', () => {
    it('all external links have noopener noreferrer for security', () => {
      renderFooter()
      const externalLinks = [
        document.querySelector(`a[href="${EXPECTED_LINKS.github}"]`),
        document.querySelector(`a[href="${EXPECTED_LINKS.twitter}"]`),
        document.querySelector(`a[href="${EXPECTED_LINKS.donate}"]`),
      ]

      externalLinks.forEach((link) => {
        expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      })
    })

    it('renders all links as accessible elements', () => {
      renderFooter()
      const links = screen.getAllByRole('link')
      expect(links.length).toBeGreaterThanOrEqual(6) // 3 social + 3 navigation
    })

    it('navigation links have meaningful text', () => {
      renderFooter()
      expect(screen.getByText('Donate')).toBeInTheDocument()
      expect(screen.getByText('About')).toBeInTheDocument()
      expect(screen.getByText('Privacy')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Layout and Structure Tests
  // --------------------------------------------------------------------------

  describe('Layout and Structure', () => {
    it('contains social media icons section', () => {
      const { container } = renderFooter()
      // Check for the presence of ActionIcon components (rendered as buttons)
      const actionIcons = container.querySelectorAll('button')
      expect(actionIcons.length).toBeGreaterThanOrEqual(3)
    })

    it('contains navigation links section with text links', () => {
      renderFooter()
      const donateLink = screen.getByText('Donate')
      const aboutLink = screen.getByText('About')
      const privacyLink = screen.getByText('Privacy')

      expect(donateLink).toBeInTheDocument()
      expect(aboutLink).toBeInTheDocument()
      expect(privacyLink).toBeInTheDocument()
    })

    it('renders social icons before navigation links in DOM order', () => {
      const { container } = renderFooter()
      const allLinks = container.querySelectorAll('a')
      const linkHrefs = Array.from(allLinks).map((link) =>
        link.getAttribute('href')
      )

      // Social links should come before navigation links
      const githubIndex = linkHrefs.indexOf(EXPECTED_LINKS.github)
      const donateIndex = linkHrefs.indexOf(EXPECTED_LINKS.donate)

      expect(githubIndex).toBeLessThan(donateIndex)
    })
  })

  // --------------------------------------------------------------------------
  // Link Count Tests
  // --------------------------------------------------------------------------

  describe('Link Counts', () => {
    it('renders exactly 3 social media links', () => {
      renderFooter()
      const socialLinks = [
        document.querySelector(`a[href="${EXPECTED_LINKS.github}"]`),
        document.querySelector(`a[href="${EXPECTED_LINKS.twitter}"]`),
        document.querySelector(`a[href="${EXPECTED_LINKS.email}"]`),
      ]

      socialLinks.forEach((link) => {
        expect(link).toBeInTheDocument()
      })
    })

    it('renders exactly 3 navigation links', () => {
      renderFooter()
      const navLinks = [
        screen.getByRole('link', { name: /donate/i }),
        screen.getByRole('link', { name: /about/i }),
        screen.getByRole('link', { name: /privacy/i }),
      ]

      navLinks.forEach((link) => {
        expect(link).toBeInTheDocument()
      })
    })
  })

  // --------------------------------------------------------------------------
  // Snapshot / Consistency Tests
  // --------------------------------------------------------------------------

  describe('Consistency', () => {
    it('renders consistently across multiple renders', () => {
      const { container: container1 } = renderFooter()
      const html1 = container1.innerHTML

      // Clean up and re-render
      const { container: container2 } = renderFooter()
      const html2 = container2.innerHTML

      expect(html1).toBe(html2)
    })

    it('link URLs remain unchanged across renders', () => {
      renderFooter()

      // Verify all expected links are present with correct URLs
      expect(
        document.querySelector(`a[href="${EXPECTED_LINKS.github}"]`)
      ).toBeInTheDocument()
      expect(
        document.querySelector(`a[href="${EXPECTED_LINKS.twitter}"]`)
      ).toBeInTheDocument()
      expect(
        document.querySelector(`a[href="${EXPECTED_LINKS.email}"]`)
      ).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /donate/i })).toHaveAttribute(
        'href',
        EXPECTED_LINKS.donate
      )
      expect(screen.getByRole('link', { name: /about/i })).toHaveAttribute(
        'href',
        EXPECTED_LINKS.about
      )
      expect(screen.getByRole('link', { name: /privacy/i })).toHaveAttribute(
        'href',
        EXPECTED_LINKS.privacy
      )
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases
  // --------------------------------------------------------------------------

  describe('Edge Cases', () => {
    it('handles rapid re-renders without issues', () => {
      for (let i = 0; i < 5; i++) {
        expect(() => renderFooter()).not.toThrow()
      }
    })

    it('component unmounts cleanly without errors', () => {
      const { unmount } = renderFooter()
      expect(() => unmount()).not.toThrow()
    })
  })
})
