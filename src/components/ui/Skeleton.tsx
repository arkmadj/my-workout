import type { HTMLAttributes, ReactElement } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Skeleton height */
  height?: number | string
  /** Skeleton width */
  width?: number | string
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
  /** Circle shape */
  circle?: boolean
  /** Visible state */
  visible?: boolean
}

// ============================================================================
// Component
// ============================================================================

/**
 * Skeleton - Custom skeleton loading component with TailwindCSS styling
 */
export const Skeleton = ({
  height,
  width,
  radius = 'md',
  circle = false,
  visible = true,
  className = '',
  style = {},
  ...props
}: SkeletonProps): ReactElement | null => {
  if (!visible) return null

  // Radius classes
  const radiusClasses = {
    xs: 'rounded-sm',
    sm: 'rounded',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full',
  }

  const baseClasses = 'animate-pulse bg-gray-200 dark:bg-gray-700'

  const classes = [
    baseClasses,
    circle ? 'rounded-full' : radiusClasses[radius],
    className,
  ].join(' ')

  const skeletonStyle = {
    height: typeof height === 'number' ? `${height}px` : height,
    width:
      circle && height
        ? height
        : typeof width === 'number'
          ? `${width}px`
          : width,
    ...style,
  }

  return <div className={classes} style={skeletonStyle} {...props} />
}
