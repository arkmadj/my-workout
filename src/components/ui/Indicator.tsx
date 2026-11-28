import type { ReactNode } from 'react'
import { forwardRef } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface IndicatorProps {
  /** Content to render with indicator */
  children: ReactNode
  /** Indicator color */
  color?: 'red' | 'blue' | 'green' | 'yellow' | 'gray'
  /** Indicator size */
  size?: number
  /** Whether to show the indicator */
  disabled?: boolean
  /** Position of the indicator */
  position?: 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'
  /** Additional CSS classes */
  className?: string
}

// ============================================================================
// Component
// ============================================================================

/**
 * Indicator - Shows a small badge/dot indicator on top of content
 *
 * @example
 * ```tsx
 * <Indicator color="red">
 *   <IconBell />
 * </Indicator>
 * ```
 */
export const Indicator = forwardRef<HTMLDivElement, IndicatorProps>(
  (
    {
      children,
      color = 'red',
      size = 8,
      disabled = false,
      position = 'top-end',
      className = '',
    },
    ref
  ) => {
    if (disabled) {
      return <>{children}</>
    }

    const colorClasses = {
      red: 'bg-red-500',
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      yellow: 'bg-yellow-500',
      gray: 'bg-gray-500',
    }

    const positionClasses = {
      'top-start': 'top-0 left-0 -translate-x-1/2 -translate-y-1/2',
      'top-end': 'top-0 right-0 translate-x-1/2 -translate-y-1/2',
      'bottom-start': 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2',
      'bottom-end': 'bottom-0 right-0 translate-x-1/2 translate-y-1/2',
    }

    return (
      <div ref={ref} className={`relative inline-block ${className}`}>
        {children}
        <span
          className={`absolute ${positionClasses[position]} ${colorClasses[color]} rounded-full border-2 border-white dark:border-gray-800`}
          style={{ width: size, height: size }}
        />
      </div>
    )
  }
)

Indicator.displayName = 'Indicator'

export default Indicator
