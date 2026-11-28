import type { ReactElement } from 'react'
import { IconMoodEmpty } from '@tabler/icons-react'
import type {
  EmptyStateProps,
  EmptyStateSizeMap,
} from '@/components/feedback/EmptyState/EmptyState.types'

// ============================================================================
// Constants
// ============================================================================

/** Size configurations for different variants */
const SIZE_CONFIG: EmptyStateSizeMap = {
  sm: {
    iconSize: 48,
    titleSize: 'text-base',
    descriptionSize: 'text-sm',
    padding: 'p-4',
    minHeight: 'min-h-[150px]',
  },
  md: {
    iconSize: 64,
    titleSize: 'text-lg',
    descriptionSize: 'text-sm',
    padding: 'p-6',
    minHeight: 'min-h-[200px]',
  },
  lg: {
    iconSize: 80,
    titleSize: 'text-xl',
    descriptionSize: 'text-base',
    padding: 'p-8',
    minHeight: 'min-h-[250px]',
  },
}

/** Default icon stroke width */
const ICON_STROKE_WIDTH = 1.5

/** Base container classes for flexbox layout and centering */
const BASE_CONTAINER_CLASSES =
  'flex flex-col items-center justify-center text-center rounded-lg'

/** Icon color classes using Tailwind dark mode */
const ICON_COLOR_CLASSES = 'text-gray-500 dark:text-gray-400'

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Builds the container class names combining base classes with size-specific config
 */
const getContainerClasses = (
  size: 'sm' | 'md' | 'lg',
  className?: string
): string => {
  const config = SIZE_CONFIG[size]
  const classes = `${BASE_CONTAINER_CLASSES} ${config.padding} ${config.minHeight}`
  return className ? `${classes} ${className}` : classes
}

// ============================================================================
// Component
// ============================================================================

/**
 * EmptyState component displays a centered message when lists or data are empty.
 *
 * Features:
 * - Configurable icon, title, and description
 * - Three size variants: 'sm', 'md', 'lg'
 * - Optional action button/element
 * - Dark mode support
 * - Accessible and responsive design
 *
 * @param props - Component props
 * @returns EmptyState component JSX element
 *
 * @example
 * ```tsx
 * <EmptyState
 *   title="No workouts yet"
 *   description="Start your fitness journey by creating your first workout!"
 *   icon={IconBarbell}
 *   action={<Button>Create Workout</Button>}
 * />
 * ```
 */
const EmptyState = ({
  title,
  description,
  icon: Icon = IconMoodEmpty,
  action,
  size = 'md',
  className,
}: EmptyStateProps): ReactElement => {
  const config = SIZE_CONFIG[size]

  return (
    <div
      className={getContainerClasses(size, className)}
      role='status'
      aria-label={title}
    >
      {/* Icon - uses currentColor from parent text color class */}
      <div className={`mb-4 ${ICON_COLOR_CLASSES}`}>
        <Icon
          size={config.iconSize}
          stroke={ICON_STROKE_WIDTH}
          aria-hidden='true'
        />
      </div>

      {/* Title */}
      <h3
        className={`font-semibold mb-2 text-gray-800 dark:text-gray-200 ${config.titleSize}`}
      >
        {title}
      </h3>

      {/* Description */}
      {description && (
        <p
          className={`text-gray-500 dark:text-gray-400 max-w-md mb-4 ${config.descriptionSize}`}
        >
          {description}
        </p>
      )}

      {/* Action */}
      {action && <div className='mt-2'>{action}</div>}
    </div>
  )
}

export default EmptyState
