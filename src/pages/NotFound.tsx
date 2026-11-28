import type { ReactElement } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '@/contexts/ThemeContext'
import { IconHome, IconArrowLeft, IconMoodSad } from '@tabler/icons-react'
import Layout from '@/components/layout/Layout/Layout.tsx'

// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Icon sizes configuration type
 */
interface IconSizes {
  /** Size for the sad mood icon */
  sad: number
  /** Size for the home icon */
  home: number
  /** Size for the arrow icon */
  arrow: number
}

// ============================================================================
// Constants
// ============================================================================

/** Icon stroke width for consistency (matches EmptyState) */
const ICON_STROKE_WIDTH: number = 1.5

/** Icon sizes configuration */
const ICON_SIZES: IconSizes = {
  sad: 80,
  home: 16,
  arrow: 14,
} as const

// ============================================================================
// Tailwind CSS Classes
// ============================================================================

/** Container classes for the main content area */
const CONTAINER_CLASSES: string = [
  'flex',
  'flex-col',
  'items-center',
  'justify-center',
  'text-center',
  'p-8',
  'min-h-[300px]',
  'sm:max-md:p-6',
  'max-sm:p-4',
  'max-sm:min-h-[250px]',
].join(' ')

/** Classes for the 404 gradient heading */
const HEADING_404_CLASSES: string = [
  'font-bold',
  'text-6xl',
  'max-sm:text-5xl',
  'leading-none',
  'mb-2',
  'bg-linear-to-r',
  'from-indigo-500',
  'to-cyan-500',
  'bg-clip-text',
  'text-transparent',
].join(' ')

/** Classes for the "Page Not Found" title */
const TITLE_CLASSES: string = [
  'font-bold',
  'text-xl',
  'max-sm:text-lg',
  'mb-2',
  'text-gray-800',
  'dark:text-gray-200',
].join(' ')

/** Classes for the description text */
const DESCRIPTION_CLASSES: string = [
  'text-gray-500',
  'dark:text-gray-400',
  'text-base',
  'max-sm:text-sm',
  'max-w-[400px]',
  'max-sm:max-w-full',
  'mb-8',
  'max-sm:mb-6',
].join(' ')

/** Classes for the navigation container */
const NAV_CONTAINER_CLASSES: string = [
  'w-full',
  'max-w-[280px]',
  'flex',
  'flex-col',
  'gap-2',
].join(' ')

/** Classes for the primary button (Back to Home) */
const PRIMARY_BUTTON_CLASSES: string = [
  'inline-flex',
  'items-center',
  'justify-center',
  'gap-2',
  'w-full',
  'px-4',
  'py-2.5',
  'rounded-md',
  'font-medium',
  'text-white',
  'bg-linear-to-r',
  'from-indigo-500',
  'to-cyan-500',
  'hover:from-indigo-600',
  'hover:to-cyan-600',
  'transition-all',
  'duration-200',
].join(' ')

/** Classes for secondary link buttons */
const SECONDARY_LINK_CLASSES: string = [
  'inline-flex',
  'items-center',
  'gap-1',
  'px-3',
  'py-1.5',
  'text-sm',
  'text-blue-600',
  'dark:text-blue-400',
  'hover:bg-blue-50',
  'dark:hover:bg-blue-900/20',
  'rounded-md',
  'transition-colors',
  'duration-200',
].join(' ')

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Gets the icon color based on color scheme
 * Uses the same colors as EmptyState for consistency
 *
 * @param isDark - Whether dark mode is enabled
 * @returns The appropriate icon color hex code
 */
const getIconColor = (isDark: boolean): string =>
  isDark ? '#909296' : '#868e96'

// ============================================================================
// Component
// ============================================================================

/**
 * NotFound page component displayed when a route doesn't exist.
 *
 * Features:
 * - Centered layout with sad icon
 * - Gradient 404 text
 * - Helpful message and navigation buttons
 * - Dark mode support
 * - Responsive design
 *
 * @returns NotFound component JSX element
 */
export default function NotFound(): ReactElement {
  const { colorScheme } = useTheme()
  const isDark: boolean = colorScheme === 'dark'

  return (
    <Layout>
      <div
        className={CONTAINER_CLASSES}
        role='main'
        aria-labelledby='not-found-title'
      >
        {/* Sad Icon */}
        <IconMoodSad
          size={ICON_SIZES.sad}
          stroke={ICON_STROKE_WIDTH}
          color={getIconColor(isDark)}
          className='mb-4'
          aria-hidden='true'
        />

        {/* 404 Gradient Text */}
        <h1 className={HEADING_404_CLASSES}>404</h1>

        {/* Title */}
        <h2 id='not-found-title' className={TITLE_CLASSES}>
          Page Not Found
        </h2>

        {/* Description */}
        <p className={DESCRIPTION_CLASSES}>
          Oops! The page you&apos;re looking for doesn&apos;t exist or has been
          moved. Let&apos;s get you back on track with your workout!
        </p>

        {/* Navigation Buttons */}
        <nav className={NAV_CONTAINER_CLASSES} aria-label='Page navigation'>
          {/* Primary Button - Back to Home */}
          <Link to='/' className={PRIMARY_BUTTON_CLASSES}>
            <IconHome size={ICON_SIZES.home} aria-hidden='true' />
            Back to Home
          </Link>

          {/* Secondary Links */}
          <div className='flex justify-center gap-2'>
            <Link to='/about' className={SECONDARY_LINK_CLASSES}>
              <IconArrowLeft size={ICON_SIZES.arrow} aria-hidden='true' />
              About
            </Link>
            <Link to='/profile' className={SECONDARY_LINK_CLASSES}>
              Profile
            </Link>
          </div>
        </nav>
      </div>
    </Layout>
  )
}
