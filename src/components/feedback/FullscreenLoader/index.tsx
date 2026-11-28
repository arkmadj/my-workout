import { useState, useEffect, type ReactElement } from 'react'

import QUOTES from '@/constants/quotes.json'
import { getRandomNumberBetween } from '@/utils/random'

// ============================================================================
// Type Definitions
// ============================================================================

/** Shape of a quote object from the quotes JSON */
interface Quote {
  quote: string
  author: string
}

/** Props for the FullscreenLoader component */
interface FullscreenLoaderProps {
  /** Whether the loader is visible */
  isVisible: boolean
}

// ============================================================================
// Constants
// ============================================================================

/** Maximum width for the quote text container */
const MAX_TEXT_WIDTH: number = 520

/** Typed quotes array */
const typedQuotes: Quote[] = QUOTES as Quote[]

// ============================================================================
// TailwindCSS Classes
// ============================================================================

/**
 * Overlay backdrop classes
 * - fixed inset-0: covers entire viewport
 * - z-[400]: matches Mantine's LoadingOverlay z-index
 * - bg-white/80 dark:bg-[#1A1B1E]/85: semi-transparent background
 * - backdrop-blur-md: enhanced blur effect for depth
 * - flex flex-col items-center justify-center: centers content vertically
 * - gap-8: spacing between spinner and quote
 */
const OVERLAY_CLASSES: string =
  'fixed inset-0 z-[400] bg-white/80 dark:bg-[#1A1B1E]/85 backdrop-blur-md flex flex-col items-center justify-center gap-8 transition-opacity duration-300'

/**
 * Spinner container classes
 * - Provides floating animation wrapper
 * - loader-float: custom floating animation from CSS
 */
const SPINNER_CONTAINER_CLASSES: string = 'loader-float'

/**
 * Loading spinner classes
 * - w-12 h-12: larger 48px size for better visibility
 * - border-[3px]: refined border thickness
 * - border-blue-100 dark:border-blue-900/50: subtle track color
 * - border-t-blue-500 border-r-blue-400: gradient-like colored segments
 * - rounded-full: circular shape
 * - loader-spinner: custom animation from CSS (spin + pulse)
 */
const SPINNER_CLASSES: string =
  'w-12 h-12 border-[3px] border-blue-100 dark:border-blue-900/50 border-t-blue-500 border-r-blue-400 dark:border-t-blue-400 dark:border-r-blue-500 rounded-full loader-spinner'

/**
 * Quote container base classes
 * - w-full max-w-lg: responsive width with max constraint
 * - break-words: handle long words
 * - px-6: generous horizontal padding
 * - text-center: centered alignment
 * - transition-all duration-500 ease-out: smooth transitions
 */
const QUOTE_CONTAINER_BASE_CLASSES: string =
  'w-full break-words px-6 text-center transition-all duration-500 ease-out'

/**
 * Quote text classes
 * - text-lg sm:text-xl: responsive font size
 * - font-semibold: balanced weight
 * - leading-relaxed: comfortable line height
 * - bg-gradient-to-br: diagonal gradient
 * - from-indigo-500 via-purple-500 to-cyan-500: rich gradient colors
 * - bg-clip-text text-transparent: gradient text effect
 * - loader-shimmer-text: subtle shimmer animation
 */
const QUOTE_TEXT_CLASSES: string =
  'text-lg sm:text-xl font-semibold leading-relaxed bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent loader-shimmer-text'

/**
 * Author text classes
 * - mt-3: spacing above
 * - text-base sm:text-lg: responsive font size
 * - font-medium: medium weight
 * - italic: italic style
 * - text-gray-500 dark:text-gray-400: subtle color
 */
const AUTHOR_TEXT_CLASSES: string =
  'mt-3 text-base sm:text-lg font-medium italic text-gray-500 dark:text-gray-400'

// ============================================================================
// Component
// ============================================================================

/**
 * FullscreenLoader - Displays a fullscreen loading overlay with rotating quotes
 *
 * Features:
 * - Semi-transparent backdrop with enhanced blur effect
 * - Floating spinner with pulse animation
 * - Rotating motivational quotes with smooth fade transitions
 * - Rich gradient text styling with shimmer effect
 * - Full dark mode support
 * - Responsive design
 */
function FullscreenLoader({
  isVisible,
}: FullscreenLoaderProps): ReactElement | null {
  const [quoteIndex, setQuoteIndex] = useState<number>(0)
  const [fade, setFade] = useState<boolean>(false)

  useEffect(() => {
    const interval: ReturnType<typeof setInterval> = setInterval(() => {
      setFade(true)
      setTimeout(() => {
        // avoid 2 times the same quote
        let newIndex: number
        do {
          newIndex = getRandomNumberBetween(0, typedQuotes.length - 1)
        } while (newIndex === quoteIndex)
        setQuoteIndex(newIndex)
        setFade(false)
      }, 500)
    }, 3500) // Longer interval for better readability

    return () => clearInterval(interval)
  }, [quoteIndex])

  if (!isVisible) return null

  return (
    <div className={OVERLAY_CLASSES}>
      {/* Spinner with floating animation container */}
      <div className={SPINNER_CONTAINER_CLASSES}>
        <div className={SPINNER_CLASSES} aria-label='Loading' role='status' />
      </div>

      {/* Quote container - integrated within flex layout */}
      <div
        className={`${QUOTE_CONTAINER_BASE_CLASSES} ${
          fade ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
        }`}
        style={{ maxWidth: `${MAX_TEXT_WIDTH}px` }}
      >
        {/* Quote text with rich gradient */}
        <p className={QUOTE_TEXT_CLASSES}>
          &ldquo;{typedQuotes[quoteIndex].quote}&rdquo;
        </p>

        {/* Author attribution */}
        <p className={AUTHOR_TEXT_CLASSES}>
          — {typedQuotes[quoteIndex].author}
        </p>
      </div>
    </div>
  )
}

export default FullscreenLoader
