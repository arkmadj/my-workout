import type {
  AnchorHTMLAttributes,
  ReactNode,
  ReactElement,
  CSSProperties,
  ElementType,
} from 'react'
import { theme, type Theme } from '@/utils/theme'

// ============================================================================
// Types
// ============================================================================

export interface AnchorProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Anchor content */
  children: ReactNode
  /** Underline style */
  underline?: boolean
  /** Text size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Font weight */
  fw?: number | 'normal' | 'medium' | 'semibold' | 'bold'
  /** Inline styles (Mantine compatibility) */
  sx?: CSSProperties | ((theme: Theme) => CSSProperties)
  /** Component to render (for React Router Link, etc.) */
  component?: ElementType
  /** Destination for Link component */
  to?: string
}

// ============================================================================
// Component
// ============================================================================

/**
 * Anchor - Custom anchor/link component with TailwindCSS styling
 */
export const Anchor = ({
  children,
  underline = true,
  size = 'md',
  fw,
  sx,
  component,
  to,
  className = '',
  style: styleProp,
  ...props
}: AnchorProps): ReactElement => {
  const Component = component || 'a'

  // Size classes
  const sizeClasses = {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
  }

  // Font weight classes
  // Numeric weights are inline: Tailwind can't generate classes built at runtime
  const fwClasses =
    typeof fw === 'number'
      ? ''
      : fw
        ? {
            normal: 'font-normal',
            medium: 'font-medium',
            semibold: 'font-semibold',
            bold: 'font-bold',
          }[fw]
        : ''

  const baseClasses =
    'text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors'
  const underlineClasses = underline
    ? 'underline'
    : 'no-underline hover:underline'

  const classes = [
    baseClasses,
    underlineClasses,
    sizeClasses[size],
    fwClasses,
    className,
  ].join(' ')

  // Process sx prop (support both object and function)
  const sxStyles = typeof sx === 'function' ? sx(theme) : sx

  // Combine styles
  const style = {
    ...(typeof fw === 'number' ? { fontWeight: fw } : {}),
    ...sxStyles,
    ...styleProp,
  }

  // Pass 'to' prop if component is provided (for React Router Link)
  const componentProps = component && to ? { to, ...props } : props

  return (
    <Component className={classes} style={style} {...componentProps}>
      {children}
    </Component>
  )
}
