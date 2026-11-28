import type { ReactNode, HTMLAttributes, ReactElement } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface SimpleGridProps extends HTMLAttributes<HTMLDivElement> {
  /** Grid content */
  children: ReactNode
  /** Number of columns */
  cols?: number
  /** Spacing between items */
  spacing?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Vertical spacing */
  verticalSpacing?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
}

// ============================================================================
// Component
// ============================================================================

/**
 * SimpleGrid - Grid container component with TailwindCSS styling
 */
export const SimpleGrid = ({
  children,
  cols = 1,
  spacing = 'md',
  verticalSpacing,
  className = '',
  style,
  ...props
}: SimpleGridProps): ReactElement => {
  // Column classes
  const colClasses =
    {
      1: 'grid-cols-1',
      2: 'grid-cols-2',
      3: 'grid-cols-3',
      4: 'grid-cols-4',
      5: 'grid-cols-5',
      6: 'grid-cols-6',
    }[cols] ?? ''
  // Column counts without a literal class fall back to an inline style
  const colStyle = colClasses
    ? undefined
    : { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }

  // Spacing classes
  const spacingClasses = {
    xs: 'gap-x-1',
    sm: 'gap-x-2',
    md: 'gap-x-4',
    lg: 'gap-x-6',
    xl: 'gap-x-8',
  }

  const verticalSpacingClasses = {
    xs: 'gap-y-1',
    sm: 'gap-y-2',
    md: 'gap-y-4',
    lg: 'gap-y-6',
    xl: 'gap-y-8',
  }

  const classes = [
    'grid',
    colClasses,
    spacingClasses[spacing],
    verticalSpacing
      ? verticalSpacingClasses[verticalSpacing]
      : spacingClasses[spacing].replace('gap-x-', 'gap-y-'),
    className,
  ].join(' ')

  return (
    <div className={classes} style={{ ...colStyle, ...style }} {...props}>
      {children}
    </div>
  )
}
