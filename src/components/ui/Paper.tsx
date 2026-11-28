import type { ReactNode, HTMLAttributes, ReactElement } from 'react'
import { getMarginStyles, type MarginProps } from './spacing'

// ============================================================================
// Types
// ============================================================================

export interface PaperProps
  extends HTMLAttributes<HTMLDivElement>, MarginProps {
  /** Paper content */
  children: ReactNode
  /** Shadow size */
  shadow?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'none'
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Padding */
  p?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** With border */
  withBorder?: boolean
}

// ============================================================================
// Component
// ============================================================================

/**
 * Paper - Container component with background and shadow
 */
export const Paper = ({
  children,
  shadow = 'sm',
  radius = 'md',
  p = 'md',
  withBorder = false,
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
}: PaperProps): ReactElement => {
  // Shadow classes - Matching Mantine's exact shadows
  const shadowClasses = {
    xs: 'shadow-[0_0.0625rem_0.1875rem_rgba(0,0,0,0.05),0_0.0625rem_0.125rem_rgba(0,0,0,0.1)] dark:shadow-[0_0.0625rem_0.1875rem_rgba(0,0,0,0.15),0_0.0625rem_0.125rem_rgba(0,0,0,0.2)]',
    sm: 'shadow-[0_0.0625rem_0.1875rem_rgba(0,0,0,0.05),rgba(0,0,0,0.05)_0_0.625rem_0.9375rem_-0.3125rem,rgba(0,0,0,0.04)_0_0.4375rem_0.4375rem_-0.3125rem] dark:shadow-[0_0.0625rem_0.1875rem_rgba(0,0,0,0.15),rgba(0,0,0,0.2)_0_0.625rem_0.9375rem_-0.3125rem,rgba(0,0,0,0.15)_0_0.4375rem_0.4375rem_-0.3125rem]',
    md: 'shadow-[0_0.0625rem_0.1875rem_rgba(0,0,0,0.05),rgba(0,0,0,0.05)_0_1.25rem_1.5625rem_-0.3125rem,rgba(0,0,0,0.04)_0_0.625rem_0.625rem_-0.3125rem] dark:shadow-[0_0.0625rem_0.1875rem_rgba(0,0,0,0.15),rgba(0,0,0,0.2)_0_1.25rem_1.5625rem_-0.3125rem,rgba(0,0,0,0.15)_0_0.625rem_0.625rem_-0.3125rem]',
    lg: 'shadow-[0_0.0625rem_0.1875rem_rgba(0,0,0,0.05),rgba(0,0,0,0.05)_0_1.75rem_1.4375rem_-0.4375rem,rgba(0,0,0,0.04)_0_0.75rem_0.75rem_-0.4375rem] dark:shadow-[0_0.0625rem_0.1875rem_rgba(0,0,0,0.15),rgba(0,0,0,0.2)_0_1.75rem_1.4375rem_-0.4375rem,rgba(0,0,0,0.15)_0_0.75rem_0.75rem_-0.4375rem]',
    xl: 'shadow-[0_0.0625rem_0.1875rem_rgba(0,0,0,0.05),rgba(0,0,0,0.05)_0_2.25rem_1.75rem_-0.4375rem,rgba(0,0,0,0.04)_0_1.0625rem_1.0625rem_-0.4375rem] dark:shadow-[0_0.0625rem_0.1875rem_rgba(0,0,0,0.15),rgba(0,0,0,0.2)_0_2.25rem_1.75rem_-0.4375rem,rgba(0,0,0,0.15)_0_1.0625rem_1.0625rem_-0.4375rem]',
    none: '',
  }

  // Radius classes - Matching Mantine's exact values
  const radiusClasses = {
    xs: 'rounded-[0.125rem]',
    sm: 'rounded-[0.25rem]',
    md: 'rounded-[0.5rem]',
    lg: 'rounded-[1rem]',
    xl: 'rounded-[2rem]',
  }

  // Padding classes - Matching Mantine's spacing scale
  // xs=10px, sm=12px, md=16px, lg=20px, xl=32px
  const paddingClasses = {
    xs: 'p-[0.625rem]',
    sm: 'p-[0.75rem]',
    md: 'p-[1rem]',
    lg: 'p-[1.25rem]',
    xl: 'p-[2rem]',
  }

  const baseClasses = 'bg-white dark:bg-[#25262b]'
  const borderClasses = withBorder
    ? 'border border-[#dee2e6] dark:border-[#373a40]'
    : ''

  const classes = [
    baseClasses,
    shadowClasses[shadow],
    radiusClasses[radius],
    paddingClasses[p],
    borderClasses,
    className,
  ].join(' ')

  return (
    <div
      className={classes}
      style={{ ...getMarginStyles({ m, mt, mb, ml, mr, mx, my }), ...style }}
      {...props}
    >
      {children}
    </div>
  )
}
