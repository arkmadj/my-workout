import type { ReactNode, HTMLAttributes, ReactElement } from 'react'
import { getMarginStyles, type MarginProps } from './spacing'

// ============================================================================
// Types
// ============================================================================

export interface DividerProps
  extends HTMLAttributes<HTMLDivElement>, MarginProps {
  /** Divider label */
  label?: ReactNode
  /** Label position */
  labelPosition?: 'left' | 'center' | 'right'
  /** Divider orientation */
  orientation?: 'horizontal' | 'vertical'
  /** Divider size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Divider color */
  color?: 'gray' | 'blue' | 'red'
}

// ============================================================================
// Component
// ============================================================================

/**
 * Divider - Divider component with TailwindCSS styling
 */
export const Divider = ({
  label,
  labelPosition = 'center',
  orientation = 'horizontal',
  size = 'xs',
  color = 'gray',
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
}: DividerProps): ReactElement => {
  const marginStyles = getMarginStyles({ m, mt, mb, ml, mr, mx, my })

  // Size classes - Mantine uses 1px border
  const sizeClasses = {
    xs: orientation === 'horizontal' ? 'border-t' : 'border-l',
    sm: orientation === 'horizontal' ? 'border-t' : 'border-l',
    md: orientation === 'horizontal' ? 'border-t-2' : 'border-l-2',
    lg: orientation === 'horizontal' ? 'border-t-[3px]' : 'border-l-[3px]',
    xl: orientation === 'horizontal' ? 'border-t-[5px]' : 'border-l-[5px]',
  }

  // Color classes - Matching Mantine's border colors
  const colorClasses = {
    gray: 'border-[#dee2e6] dark:border-[#373a40]',
    blue: 'border-[#228be6] dark:border-[#228be6]',
    red: 'border-[#fa5252] dark:border-[#fa5252]',
  }

  if (!label) {
    const classes = [
      sizeClasses[size],
      colorClasses[color],
      orientation === 'vertical' ? 'h-full' : 'w-full',
      className,
    ].join(' ')

    return (
      <div
        className={classes}
        style={{ ...marginStyles, ...style }}
        {...props}
      />
    )
  }

  // With label
  const labelPositionClasses = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
  }

  return (
    <div
      className={`flex items-center ${labelPositionClasses[labelPosition]} ${className}`}
      style={{ ...marginStyles, ...style }}
      {...props}
    >
      {labelPosition !== 'left' && (
        <div className={`flex-1 ${sizeClasses[size]} ${colorClasses[color]}`} />
      )}
      <span className='px-2.5 text-xs text-[#868e96] dark:text-[#909296] font-medium'>
        {label}
      </span>
      {labelPosition !== 'right' && (
        <div className={`flex-1 ${sizeClasses[size]} ${colorClasses[color]}`} />
      )}
    </div>
  )
}
