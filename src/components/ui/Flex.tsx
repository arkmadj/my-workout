import { forwardRef } from 'react'
import { getMarginStyles, type MarginProps } from './spacing'

export interface FlexProps
  extends React.HTMLAttributes<HTMLDivElement>, MarginProps {
  /** Flex direction */
  direction?: 'row' | 'column' | 'row-reverse' | 'column-reverse'
  /** Justify content */
  justify?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly'
  /** Align items */
  align?: 'start' | 'end' | 'center' | 'baseline' | 'stretch'
  /** Flex wrap */
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse'
  /** Gap between items */
  gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
  /** Whether to use inline-flex */
  inline?: boolean
}

const directionMap = {
  row: 'flex-row',
  column: 'flex-col',
  'row-reverse': 'flex-row-reverse',
  'column-reverse': 'flex-col-reverse',
}

const justifyMap = {
  start: 'justify-start',
  end: 'justify-end',
  center: 'justify-center',
  between: 'justify-between',
  around: 'justify-around',
  evenly: 'justify-evenly',
}

const alignMap = {
  start: 'items-start',
  end: 'items-end',
  center: 'items-center',
  baseline: 'items-baseline',
  stretch: 'items-stretch',
}

const wrapMap = {
  nowrap: 'flex-nowrap',
  wrap: 'flex-wrap',
  'wrap-reverse': 'flex-wrap-reverse',
}

const gapMap = {
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
}

export const Flex = forwardRef<HTMLDivElement, FlexProps>(
  (
    {
      direction = 'row',
      justify = 'start',
      align = 'stretch',
      wrap = 'nowrap',
      gap = 'md',
      inline = false,
      m,
      mt,
      mb,
      ml,
      mr,
      mx,
      my,
      className = '',
      style,
      children,
      ...props
    },
    ref
  ) => {
    // Numeric gaps are inline: Tailwind can't generate classes built at runtime
    const gapClass = typeof gap === 'number' ? '' : gapMap[gap]
    const inlineStyle = {
      ...(typeof gap === 'number' ? { gap } : {}),
      ...getMarginStyles({ m, mt, mb, ml, mr, mx, my }),
      ...style,
    }

    return (
      <div
        ref={ref}
        className={`${inline ? 'inline-flex' : 'flex'} ${directionMap[direction]} ${justifyMap[justify]} ${alignMap[align]} ${wrapMap[wrap]} ${gapClass} ${className}`}
        style={inlineStyle}
        {...props}
      >
        {children}
      </div>
    )
  }
)

Flex.displayName = 'Flex'
