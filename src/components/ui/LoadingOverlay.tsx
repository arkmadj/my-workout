import type { ReactElement } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface LoadingOverlayProps {
  /** Whether the overlay is visible */
  visible: boolean
  /** Overlay opacity */
  opacity?: number
  /** Blur amount */
  blur?: number
  /** Loading text */
  loaderText?: string
}

// ============================================================================
// Component
// ============================================================================

/**
 * LoadingOverlay - Custom loading overlay component with TailwindCSS styling
 */
export const LoadingOverlay = ({
  visible,
  opacity = 0.75,
  blur = 0,
  loaderText,
}: LoadingOverlayProps): ReactElement | null => {
  if (!visible) return null

  const overlayStyle = {
    backgroundColor: `rgba(255, 255, 255, ${opacity})`,
    backdropFilter: blur > 0 ? `blur(${blur}px)` : undefined,
  }

  const darkOverlayStyle = {
    backgroundColor: `rgba(0, 0, 0, ${opacity})`,
  }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center'>
      {/* Light mode overlay */}
      <div className='absolute inset-0 dark:hidden' style={overlayStyle} />
      {/* Dark mode overlay */}
      <div
        className='absolute inset-0 hidden dark:block'
        style={darkOverlayStyle}
      />

      {/* Spinner */}
      <div className='relative z-10 flex flex-col items-center gap-4'>
        <div className='w-12 h-12 border-4 border-blue-200 dark:border-blue-800 border-t-blue-600 dark:border-t-blue-400 rounded-full animate-spin' />
        {loaderText && (
          <p className='text-gray-900 dark:text-gray-100 font-medium'>
            {loaderText}
          </p>
        )}
      </div>
    </div>
  )
}
