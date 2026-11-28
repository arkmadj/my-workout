import type {
  ReactNode,
  HTMLAttributes,
  CSSProperties,
  ElementType,
} from 'react'
import { forwardRef } from 'react'
import { theme, type Theme } from '@/utils/theme'
import {
  getMarginStyles,
  getPaddingStyles,
  type MarginProps,
  type PaddingProps,
} from './spacing'

// ============================================================================
// Types
// ============================================================================

/**
 * Extended CSS properties that support pseudo-selectors and nested styles
 */
export type ExtendedCSSProperties = CSSProperties & {
  [key: string]: unknown
}

export interface BoxProps
  extends HTMLAttributes<HTMLDivElement>, MarginProps, PaddingProps {
  /** Box content */
  children?: ReactNode
  /** Custom styles (Mantine compatibility) - supports pseudo-selectors like '&:hover' */
  sx?: ExtendedCSSProperties | ((theme: Theme) => ExtendedCSSProperties)
  /** HTML element to render */
  component?: ElementType
}

// ============================================================================
// Component
// ============================================================================

/**
 * Box - Generic container component with TailwindCSS styling
 */
export const Box = forwardRef<HTMLDivElement, BoxProps>(
  (
    {
      children,
      sx,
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
      component: Component = 'div',
      className = '',
      style = {},
      ...props
    },
    ref
  ) => {
    // Process sx prop (support both object and function)
    const sxStyles = typeof sx === 'function' ? sx(theme) : sx || {}

    // Mantine-style spacing props (theme keys or pixel numbers)
    const spacingStyles: CSSProperties = {
      ...getMarginStyles({ m, mt, mb, ml, mr, mx, my }),
      ...getPaddingStyles({ p, pt, pb, pl, pr, px, py }),
    }

    const combinedStyle = { ...spacingStyles, ...sxStyles, ...style }

    return (
      <Component
        ref={ref}
        className={className}
        style={combinedStyle}
        {...props}
      >
        {children}
      </Component>
    )
  }
)

Box.displayName = 'Box'
