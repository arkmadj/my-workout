import { forwardRef } from 'react'

export interface TitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Title order (h1-h6) */
  order?: 1 | 2 | 3 | 4 | 5 | 6
  /** Font size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'
  /** Font weight */
  weight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold'
  /** Text alignment */
  align?: 'left' | 'center' | 'right'
  /** Text color */
  color?: string
}

const sizeMap = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl',
  '3xl': 'text-3xl',
  '4xl': 'text-4xl',
}

const weightMap = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
  extrabold: 'font-extrabold',
}

const alignMap = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

export const Title = forwardRef<HTMLHeadingElement, TitleProps>(
  (
    {
      order = 1,
      size,
      weight = 'bold',
      align = 'left',
      color,
      className = '',
      children,
      style,
      ...props
    },
    ref
  ) => {
    const Component = `h${order}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

    // Default sizes based on order if not specified
    const defaultSizes: Record<number, keyof typeof sizeMap> = {
      1: '4xl',
      2: '3xl',
      3: '2xl',
      4: 'xl',
      5: 'lg',
      6: 'md',
    }

    const sizeClass = size ? sizeMap[size] : sizeMap[defaultSizes[order]]

    return (
      <Component
        ref={ref}
        className={`${sizeClass} ${weightMap[weight]} ${alignMap[align]} text-gray-900 dark:text-gray-100 ${className}`}
        style={{ color, ...style }}
        {...props}
      >
        {children}
      </Component>
    )
  }
)

Title.displayName = 'Title'
