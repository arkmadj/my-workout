import type { ReactNode, ReactElement } from 'react'
import { useState, useRef, useEffect } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface TooltipProps {
  /** Tooltip label */
  label: ReactNode
  /** Element to wrap */
  children: ReactElement
  /** Tooltip position */
  position?: 'top' | 'bottom' | 'left' | 'right'
  /** Show arrow */
  withArrow?: boolean
  /** Disabled state */
  disabled?: boolean
  /** Custom class name */
  className?: string
}

// ============================================================================
// Component
// ============================================================================

/**
 * Tooltip - Custom tooltip component with TailwindCSS styling
 */
export const Tooltip = ({
  label,
  children,
  position = 'top',
  withArrow = false,
  disabled = false,
  className = '',
}: TooltipProps): ReactElement => {
  const [isVisible, setIsVisible] = useState(false)
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({})
  const triggerRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isVisible && triggerRef.current && tooltipRef.current) {
      const triggerRect = triggerRef.current.getBoundingClientRect()
      const tooltipRect = tooltipRef.current.getBoundingClientRect()

      let top = 0
      let left = 0

      switch (position) {
        case 'top':
          top = triggerRect.top - tooltipRect.height - 8
          left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2
          break
        case 'bottom':
          top = triggerRect.bottom + 8
          left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2
          break
        case 'left':
          top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2
          left = triggerRect.left - tooltipRect.width - 8
          break
        case 'right':
          top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2
          left = triggerRect.right + 8
          break
      }

      setTooltipStyle({
        position: 'fixed',
        top: `${top}px`,
        left: `${left}px`,
        zIndex: 9999,
      })
    }
  }, [isVisible, position])

  if (disabled) {
    return children
  }

  const arrowClasses = withArrow
    ? 'after:content-[""] after:absolute after:w-2 after:h-2 after:bg-gray-900 dark:after:bg-gray-700 after:rotate-45'
    : ''
  const arrowPosition = {
    top: 'after:bottom-[-4px] after:left-1/2 after:-translate-x-1/2',
    bottom: 'after:top-[-4px] after:left-1/2 after:-translate-x-1/2',
    left: 'after:right-[-4px] after:top-1/2 after:-translate-y-1/2',
    right: 'after:left-[-4px] after:top-1/2 after:-translate-y-1/2',
  }

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onFocus={() => setIsVisible(true)}
        onBlur={() => setIsVisible(false)}
        className='inline-block'
      >
        {children}
      </div>

      {isVisible && (
        <div
          ref={tooltipRef}
          role='tooltip'
          className={`px-2 py-1 text-xs font-medium text-white bg-gray-900 dark:bg-gray-700 rounded shadow-lg whitespace-nowrap ${arrowClasses} ${withArrow ? arrowPosition[position] : ''} ${className}`}
          style={tooltipStyle}
        >
          {label}
        </div>
      )}
    </>
  )
}
