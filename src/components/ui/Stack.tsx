import type { ReactNode, HTMLAttributes, ReactElement } from 'react'
import {
  getMarginStyles,
  getPaddingStyles,
  type MarginProps,
  type PaddingProps,
} from './spacing'

// ============================================================================
// Types
// ============================================================================

export interface StackProps
  extends HTMLAttributes<HTMLDivElement>, MarginProps, PaddingProps {
  /** Stack content */
  children: ReactNode
  /** Spacing between items */
  spacing?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Alignment */
  align?: 'start' | 'center' | 'end' | 'stretch'
}

// ============================================================================
// Component
// ============================================================================

/**
 * Stack - Vertical flex container component with TailwindCSS styling
 */
export const Stack = ({
  children,
  spacing = 'md',
  align = 'stretch',
  m,
  mt,
  mb,
  ml,
  mr,
  mx,
  my,
  p,
  pt,
  pb,
  pl,
  pr,
  px,
  py,
  className = '',
  style,
  ...props
}: StackProps): ReactElement => {
  // Spacing classes
  const spacingClasses = {
    xs: 'gap-1',
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
    xl: 'gap-8',
  }

  // Alignment classes
  const alignClasses = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
  }

  const classes = [
    'flex flex-col',
    spacingClasses[spacing],
    alignClasses[align],
    className,
  ].join(' ')

  return (
    <div
      className={classes}
      style={{
        ...getMarginStyles({ m, mt, mb, ml, mr, mx, my }),
        ...getPaddingStyles({ p, pt, pb, pl, pr, px, py }),
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  )
}
