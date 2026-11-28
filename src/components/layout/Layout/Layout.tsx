import type { ReactElement, ReactNode, Dispatch, SetStateAction } from 'react'
import { useTheme } from '@/contexts/ThemeContext'
import { IconX } from '@tabler/icons-react'
import Header from '@/components/layout/Header/Header.tsx'
import Footer from '@/components/layout/Footer/Footer'
import useAccount from '@/hooks/useAccount.ts'
import FullscreenLoader from '@/components/feedback/FullscreenLoader/index.tsx'

// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Error object structure for displaying error notifications
 */
export interface LayoutError {
  /** Error message title displayed in the notification */
  message: string
  /** Detailed error description displayed in the notification body */
  details?: string
}

/**
 * Account data structure returned from useAccount hook
 */
interface AccountData {
  /** Whether account data is currently being loaded */
  isLoading?: boolean
  /** User data object */
  data?: Record<string, unknown>
}

/**
 * Account hook return type
 */
type UseAccountReturn = [
  AccountData,
  (newUser: Record<string, unknown>) => Promise<unknown>,
]

/**
 * Props for the Layout component
 */
export interface LayoutProps {
  /** Child components to render in the main content area */
  children: ReactNode
  /** Whether data is currently being fetched (shows loading overlay) */
  isFetching?: boolean
  /** Error object to display as a notification banner */
  error?: LayoutError | null
  /** Function to clear/update the error state */
  setError?: Dispatch<SetStateAction<LayoutError | null>>
}

// ============================================================================
// TailwindCSS Classes
// ============================================================================

/**
 * Base classes shared between light and dark modes
 * - flex flex-col items-center: centers content vertically and horizontally
 * - p-8 max-sm:p-0: 2rem padding on desktop, 0 on mobile (< 640px)
 * - min-h-screen max-sm:min-h-full: full viewport height on desktop, auto on mobile
 */
const BASE_MAIN_CLASSES =
  'flex flex-col items-center justify-center p-8 max-sm:p-0 min-h-screen max-sm:min-h-full'

/**
 * Light mode background with radial gradients overlay
 * Uses arbitrary CSS value for the complex gradient pattern
 */
const LIGHT_BG_GRADIENT = `[background-image:radial-gradient(circle_at_82%_60%,rgba(59,59,59,0.06)_0%,rgba(59,59,59,0.06)_69%,transparent_69%,transparent_100%),radial-gradient(circle_at_36%_0%,rgba(185,185,185,0.06)_0%,rgba(185,185,185,0.06)_59%,transparent_59%,transparent_100%),radial-gradient(circle_at_58%_82%,rgba(183,183,183,0.06)_0%,rgba(183,183,183,0.06)_17%,transparent_17%,transparent_100%),radial-gradient(circle_at_71%_32%,rgba(19,19,19,0.06)_0%,rgba(19,19,19,0.06)_40%,transparent_40%,transparent_100%),radial-gradient(circle_at_77%_5%,rgba(31,31,31,0.06)_0%,rgba(31,31,31,0.06)_52%,transparent_52%,transparent_100%),radial-gradient(circle_at_96%_80%,rgba(11,11,11,0.06)_0%,rgba(11,11,11,0.06)_73%,transparent_73%,transparent_100%),radial-gradient(circle_at_91%_59%,rgba(252,252,252,0.06)_0%,rgba(252,252,252,0.06)_44%,transparent_44%,transparent_100%),radial-gradient(circle_at_52%_82%,rgba(223,223,223,0.06)_0%,rgba(223,223,223,0.06)_87%,transparent_87%,transparent_100%),radial-gradient(circle_at_84%_89%,rgba(160,160,160,0.06)_0%,rgba(160,160,160,0.06)_57%,transparent_57%,transparent_100%),linear-gradient(90deg,rgb(254,242,164),rgb(166,255,237))]`

/**
 * Dark mode background with radial gradients overlay
 * Uses arbitrary CSS value for the complex gradient pattern
 */
const DARK_BG_GRADIENT = `[background-image:radial-gradient(circle_at_84%_82%,rgba(217,217,217,0.03)_0%,rgba(217,217,217,0.03)_21%,transparent_21%,transparent_100%),radial-gradient(circle_at_75%_56%,rgba(3,3,3,0.03)_0%,rgba(3,3,3,0.03)_30%,transparent_30%,transparent_100%),radial-gradient(circle_at_74%_53%,rgba(153,153,153,0.03)_0%,rgba(153,153,153,0.03)_95%,transparent_95%,transparent_100%),radial-gradient(circle_at_86%_43%,rgba(209,209,209,0.03)_0%,rgba(209,209,209,0.03)_83%,transparent_83%,transparent_100%),radial-gradient(circle_at_64%_88%,rgba(192,192,192,0.03)_0%,rgba(192,192,192,0.03)_2%,transparent_2%,transparent_100%),radial-gradient(circle_at_73%_77%,rgba(205,205,205,0.03)_0%,rgba(205,205,205,0.03)_18%,transparent_18%,transparent_100%),radial-gradient(circle_at_57%_51%,rgba(161,161,161,0.03)_0%,rgba(161,161,161,0.03)_64%,transparent_64%,transparent_100%),radial-gradient(circle_at_40%_84%,rgba(115,115,115,0.03)_0%,rgba(115,115,115,0.03)_14%,transparent_14%,transparent_100%),linear-gradient(90deg,rgb(0,0,0),rgb(0,0,0))]`

/**
 * Main card classes for the content container
 * - w-full: ensures the card takes full width up to max-width for proper centering
 * - max-w-[760px]: matches original maxWidth
 * - max-sm:rounded-none max-sm:h-full: removes border radius and sets full height on mobile
 */
const MAIN_CARD_CLASSES =
  'w-full max-w-[760px] max-sm:rounded-none max-sm:h-full mx-auto'

// ============================================================================
// Component
// ============================================================================

/**
 * Main layout wrapper component that provides consistent structure across pages.
 *
 * Features:
 * - Header with navigation
 * - Error notification banner (when error is present)
 * - Loading overlay during data fetching
 * - Main content area for child components
 * - Footer section
 * - Dark/light mode styling support
 *
 * @param props - Layout component props
 * @returns Layout component JSX element
 */
const Layout = ({
  children,
  isFetching = false,
  error = null,
  setError,
}: LayoutProps): ReactElement => {
  // Hooks
  const [account = {} as AccountData]: UseAccountReturn =
    useAccount() as UseAccountReturn
  const { colorScheme } = useTheme()

  // Derived state
  const isDark: boolean = colorScheme === 'dark'
  const { isLoading = false }: AccountData = account
  const showLoader: boolean = isLoading || isFetching

  /**
   * Handle closing the error notification
   */
  const handleErrorClose = (): void => {
    if (setError) {
      setError(null)
    }
  }

  /**
   * Get the appropriate main class based on color scheme
   */
  const getMainClassName = (): string => {
    const bgGradient = isDark ? DARK_BG_GRADIENT : LIGHT_BG_GRADIENT
    return `${BASE_MAIN_CLASSES} ${bgGradient}`
  }

  return (
    <main className={getMainClassName()}>
      {/* Error Notification Banner */}
      {error && (
        <div className='mb-4 w-full max-w-190'>
          <div
            role='alert'
            className='bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3'
          >
            <div className='shrink-0 mt-0.5'>
              <IconX size={18} className='text-red-600 dark:text-red-400' />
            </div>
            <div className='flex-1'>
              <h3 className='text-sm font-semibold text-red-800 dark:text-red-200 mb-1'>
                {error.message}
              </h3>
              {error.details && (
                <p className='text-sm text-red-700 dark:text-red-300'>
                  {error.details}
                </p>
              )}
            </div>
            <button
              onClick={handleErrorClose}
              className='shrink-0 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 transition-colors'
              aria-label='Close notification'
            >
              <IconX size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Main Card Container */}
      <div
        className={`${MAIN_CARD_CLASSES} bg-white dark:bg-gray-800 shadow rounded-lg border border-gray-200 dark:border-gray-700`}
      >
        {/* Header Section */}
        <div className='border-b border-gray-200 dark:border-gray-700 px-4 py-3'>
          <Header />
        </div>

        {/* Main Content Section */}
        <div className='px-4 py-4 relative'>
          <FullscreenLoader isVisible={showLoader} />
          {children}
        </div>

        {/* Footer Section */}
        <div className='border-t border-gray-200 dark:border-gray-700 px-4 py-6 mt-6'>
          <Footer />
        </div>
      </div>
    </main>
  )
}

export default Layout
