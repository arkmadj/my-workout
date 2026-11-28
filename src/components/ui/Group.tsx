import type { ReactNode, HTMLAttributes, ReactElement } from 'react'
import { getMarginStyles, type MarginProps } from './spacing'

// ============================================================================
// Types
// ============================================================================

export interface GroupProps
  extends HTMLAttributes<HTMLDivElement>, MarginProps {
  /** Group content */
  children: ReactNode
  /** Spacing between items */
  spacing?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Alignment */
  align?: 'start' | 'center' | 'end' | 'stretch'
  /** Justify content */
  position?: 'left' | 'center' | 'right' | 'apart'
  /** Grow items */
  grow?: boolean
  /** No wrap */
  noWrap?: boolean
}

// ============================================================================
// Component
// ============================================================================

/**
 * Group - Horizontal flex container component with TailwindCSS styling
 */
export const Group = ({
  children,
  spacing = 'md',
  align = 'center',
  position = 'left',
  grow = false,
  noWrap = false,
  m,
  mt,
  mb,
  ml,
  mr,
  mx,
  my,
  className = '',
  style,
  ...props
}: GroupProps): ReactElement => {
  const marginStyles = getMarginStyles({ m, mt, mb, ml, mr, mx, my })

  // Spacing classes - Matching Mantine's gap values
  const spacingClasses = {
    xs: 'gap-[0.625rem]',
    sm: 'gap-[0.75rem]',
    md: 'gap-[1rem]',
    lg: 'gap-[1.25rem]',
    xl: 'gap-[2rem]',
  }

  // Alignment classes
  const alignClasses = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
  }

  // Position classes
  const positionClasses = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
    apart: 'justify-between',
  }

  const classes = [
    'flex',
    spacingClasses[spacing],
    alignClasses[align],
    positionClasses[position],
    grow ? '[&>*]:flex-1' : '',
    noWrap ? 'flex-nowrap' : 'flex-wrap',
    className,
  ].join(' ')

  return (
    <div className={classes} style={{ ...marginStyles, ...style }} {...props}>
      {children}
    </div>
  )
}
