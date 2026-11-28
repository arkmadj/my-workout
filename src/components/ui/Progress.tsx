import { forwardRef } from 'react'

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Progress value from 0 to 100 */
  value?: number
  /** Progress bar color */
  color?: 'blue' | 'red' | 'green' | 'yellow' | 'gray' | 'purple' | 'pink'
  /** Progress bar size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Whether to show stripes */
  striped?: boolean
  /** Whether to animate stripes */
  animate?: boolean
}

const sizeMap = {
  xs: 'h-1',
  sm: 'h-2',
  md: 'h-3',
  lg: 'h-4',
  xl: 'h-6',
}

const radiusMap = {
  xs: 'rounded-sm',
  sm: 'rounded',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
}

const colorMap = {
  blue: 'bg-blue-500',
  red: 'bg-red-500',
  green: 'bg-green-500',
  yellow: 'bg-yellow-500',
  gray: 'bg-gray-500',
  purple: 'bg-purple-500',
  pink: 'bg-pink-500',
}

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      value = 0,
      color = 'blue',
      size = 'md',
      radius = 'sm',
      striped = false,
      animate = false,
      className = '',
      ...props
    },
    ref
  ) => {
    const clampedValue = Math.min(100, Math.max(0, value))

    return (
      <div
        ref={ref}
        className={`w-full bg-gray-200 dark:bg-gray-700 overflow-hidden ${sizeMap[size]} ${radiusMap[radius]} ${className}`}
        role='progressbar'
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={100}
        {...props}
      >
        <div
          className={`h-full transition-all duration-300 ${colorMap[color]} ${
            striped
              ? 'bg-gradient-to-r from-transparent via-white/20 to-transparent bg-[length:1rem_100%]'
              : ''
          } ${animate ? 'animate-pulse' : ''}`}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
    )
  }
)

Progress.displayName = 'Progress'
