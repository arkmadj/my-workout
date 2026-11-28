import type { ReactElement } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '@/contexts/ThemeContext'
import { ActionIcon, Tooltip } from '@/components/ui'
import {
  IconBrandGithub,
  IconMail,
  IconBrandTwitter,
  IconHeart,
} from '@tabler/icons-react'
import styles from './Footer.module.css'

// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Social link type identifier
 */
type SocialType = 'github' | 'twitter' | 'email'

/**
 * External link configuration
 */
interface ExternalLink {
  /** Link URL */
  href: string
  /** Whether to open in new tab */
  openInNewTab: boolean
  /** Link label for accessibility */
  label: string
  /** Social link type for styling */
  type: SocialType
}

/**
 * Internal navigation link configuration
 */
interface InternalLink {
  /** Route path */
  to: string
  /** Link display text */
  text: string
}

// ============================================================================
// Constants
// ============================================================================

/** GitHub repository URL */
const GITHUB_URL: string = 'https://github.com/Vincenius/workout-lol'

/** Twitter profile URL */
const TWITTER_URL: string = 'https://twitter.com/wweb_dev'

/** Contact email address */
const EMAIL_URL: string = 'mailto:info@workout.lol'

/** Donation page URL */
const DONATE_URL: string = 'https://ko-fi.com/workout_lol'

/** Icon size for social links */
const SOCIAL_ICON_SIZE: number = 20

/** Icon size for donate heart */
const HEART_ICON_SIZE: number = 14

/** Social media links configuration */
const SOCIAL_LINKS: readonly ExternalLink[] = [
  {
    href: GITHUB_URL,
    openInNewTab: true,
    label: 'View on GitHub',
    type: 'github',
  },
  {
    href: TWITTER_URL,
    openInNewTab: true,
    label: 'Follow on Twitter',
    type: 'twitter',
  },
  {
    href: EMAIL_URL,
    openInNewTab: false,
    label: 'Send us an email',
    type: 'email',
  },
] as const

/** Navigation links configuration */
const NAV_LINKS: readonly InternalLink[] = [
  { to: '/about', text: 'About' },
  { to: '/privacy', text: 'Privacy' },
] as const

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get the appropriate icon component for a social link
 * @param type - The social link type
 * @returns The icon component to render
 */
const getSocialIcon = (type: SocialType): ReactElement => {
  const iconProps = { size: SOCIAL_ICON_SIZE, stroke: 1.5 }
  switch (type) {
    case 'github':
      return <IconBrandGithub {...iconProps} />
    case 'twitter':
      return <IconBrandTwitter {...iconProps} />
    case 'email':
      return <IconMail {...iconProps} />
    default:
      return <IconMail {...iconProps} />
  }
}

/**
 * Get combined class names for social link
 * @param type - The social link type
 * @param isDark - Whether dark mode is active
 * @returns Combined class names
 */
const getSocialLinkClass = (type: SocialType, isDark: boolean): string => {
  const baseClass = styles.socialLink
  const darkClass = isDark ? styles.socialLinkDark : ''
  const typeClass = styles[type] || ''
  return `${baseClass} ${darkClass} ${typeClass}`.trim()
}

/**
 * Get combined class names for nav link
 * @param isDark - Whether dark mode is active
 * @param isDonate - Whether this is the donate link
 * @returns Combined class names
 */
const getNavLinkClass = (
  isDark: boolean,
  isDonate: boolean = false
): string => {
  if (isDonate) {
    return isDark
      ? `${styles.navLink} ${styles.donateLink} ${styles.donateLinkDark}`
      : `${styles.navLink} ${styles.donateLink}`
  }
  return isDark ? `${styles.navLink} ${styles.navLinkDark}` : styles.navLink
}

// ============================================================================
// Component
// ============================================================================

/**
 * Footer component that displays social media links and navigation.
 *
 * Features:
 * - Social media icon links with tooltips (GitHub, Twitter, Email)
 * - Navigation links with pill-style buttons (Donate, About, Privacy)
 * - Responsive layout with proper stacking on mobile
 * - Dark/light mode support
 * - Hover animations and visual feedback
 * - Proper security attributes for external links
 *
 * @returns Footer component JSX element
 */
const Footer = (): ReactElement => {
  // Hooks
  const { colorScheme } = useTheme()
  const isDark: boolean = colorScheme === 'dark'

  return (
    <footer className={styles.footer}>
      {/* Social Links Section */}
      <div className={styles.socialSection}>
        {SOCIAL_LINKS.map((link: ExternalLink) => (
          <Tooltip key={link.href} label={link.label} withArrow position='top'>
            <a
              href={link.href}
              target={link.openInNewTab ? '_blank' : undefined}
              rel={link.openInNewTab ? 'noopener noreferrer' : undefined}
              className={getSocialLinkClass(link.type, isDark)}
              aria-label={link.label}
            >
              <ActionIcon
                variant='subtle'
                color='gray'
                size='lg'
                radius='md'
                className={styles.socialIcon}
              >
                {getSocialIcon(link.type)}
              </ActionIcon>
            </a>
          </Tooltip>
        ))}
      </div>

      {/* Navigation Links Section */}
      <nav className={styles.navSection}>
        {/* Donate Link (Special styling) */}
        <Tooltip label='Support the project' withArrow position='top'>
          <a
            href={DONATE_URL}
            target='_blank'
            rel='noopener noreferrer'
            className={getNavLinkClass(isDark, true)}
          >
            <IconHeart size={HEART_ICON_SIZE} stroke={2} />
            Donate
          </a>
        </Tooltip>

        <span
          className={
            isDark
              ? `${styles.separator} ${styles.separatorDark}`
              : styles.separator
          }
        />

        {/* Regular Navigation Links */}
        {NAV_LINKS.map((link: InternalLink, index: number) => (
          <span key={link.to}>
            <Link to={link.to} className={getNavLinkClass(isDark)}>
              {link.text}
            </Link>
            {index < NAV_LINKS.length - 1 && (
              <span
                className={
                  isDark
                    ? `${styles.separator} ${styles.separatorDark}`
                    : styles.separator
                }
              />
            )}
          </span>
        ))}
      </nav>
    </footer>
  )
}

export default Footer
