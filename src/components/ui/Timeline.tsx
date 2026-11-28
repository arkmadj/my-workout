import type { ReactNode, HTMLAttributes, ReactElement } from 'react'
import { Children, createContext, useContext } from 'react'

// ============================================================================
// Types
// ============================================================================

type TimelineColor = 'blue' | 'red' | 'gray' | 'green' | 'yellow'

interface TimelineContextValue {
  active: number
  color: TimelineColor
  bulletSize: number
  lineWidth: number
}

export interface TimelineProps extends HTMLAttributes<HTMLDivElement> {
  /** Timeline content */
  children: ReactNode
  /** Active item index */
  active: number
  /** Timeline color */
  color?: TimelineColor
  /** Bullet size */
  bulletSize?: number
  /** Line width */
  lineWidth?: number
}

export interface TimelineItemProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title'
> {
  /** Timeline item content */
  children: ReactNode
  /** Item bullet/icon */
  bullet?: ReactNode
  /** Item title */
  title?: ReactNode
}

// ============================================================================
// Context
// ============================================================================

const TimelineContext = createContext<TimelineContextValue>({
  active: 0,
  color: 'blue',
  bulletSize: 20,
  lineWidth: 2,
})

/** Position of an item within its Timeline (set by the Timeline root) */
const TimelineIndexContext = createContext<number>(0)

// ============================================================================
// Components
// ============================================================================

/**
 * Timeline - Custom timeline component with TailwindCSS styling
 */
export const Timeline = ({
  children,
  active,
  color = 'blue',
  bulletSize = 20,
  lineWidth = 2,
  className = '',
  ...props
}: TimelineProps): ReactElement => {
  return (
    <TimelineContext.Provider value={{ active, color, bulletSize, lineWidth }}>
      <div className={`relative ${className}`} {...props}>
        {Children.map(children, (child, index) => (
          <TimelineIndexContext.Provider value={index}>
            {child}
          </TimelineIndexContext.Provider>
        ))}
      </div>
    </TimelineContext.Provider>
  )
}

/**
 * TimelineItem - Timeline item component
 */
export const TimelineItem = ({
  children,
  bullet,
  title,
  className = '',
  ...props
}: TimelineItemProps): ReactElement => {
  const { active, color, bulletSize, lineWidth } = useContext(TimelineContext)
  const index = useContext(TimelineIndexContext)
  // Mantine semantics: every item up to and including `active` is highlighted
  const isActive = index <= active

  const colorClasses: Record<TimelineColor, string> = {
    blue: 'border-blue-500 bg-blue-500',
    red: 'border-red-500 bg-red-500',
    gray: 'border-gray-500 bg-gray-500',
    green: 'border-green-500 bg-green-500',
    yellow: 'border-yellow-500 bg-yellow-500',
  }

  const inactiveColorClasses: Record<TimelineColor, string> = {
    blue: 'border-blue-200 bg-blue-100 dark:border-blue-800 dark:bg-blue-900',
    red: 'border-red-200 bg-red-100 dark:border-red-800 dark:bg-red-900',
    gray: 'border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-900',
    green:
      'border-green-200 bg-green-100 dark:border-green-800 dark:bg-green-900',
    yellow:
      'border-yellow-200 bg-yellow-100 dark:border-yellow-800 dark:bg-yellow-900',
  }

  return (
    <div className={`relative pl-8 pb-8 last:pb-0 ${className}`} {...props}>
      {/* Line */}
      <div
        className='absolute top-0 bottom-0 bg-gray-200 dark:bg-gray-700 -z-10'
        style={{ width: lineWidth, left: bulletSize / 2 - lineWidth / 2 }}
      />

      {/* Bullet */}
      <div
        className={`absolute left-0 top-0 rounded-full border-2 flex items-center justify-center ${
          isActive ? colorClasses[color] : inactiveColorClasses[color]
        }`}
        style={{ width: bulletSize, height: bulletSize }}
      >
        {bullet && <span className='text-white text-xs'>{bullet}</span>}
      </div>

      {/* Content */}
      <div>
        {title && (
          <div className='font-medium text-gray-900 dark:text-gray-100 mb-1'>
            {title}
          </div>
        )}
        <div className='text-gray-600 dark:text-gray-400'>{children}</div>
      </div>
    </div>
  )
}

// Attach TimelineItem to Timeline
Timeline.Item = TimelineItem
