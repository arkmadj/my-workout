import type {
  ReactNode,
  ButtonHTMLAttributes,
  ReactElement,
  CSSProperties,
  ElementType,
} from 'react'
import { forwardRef } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface ActionIconProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon variant style */
  variant?: 'filled' | 'light' | 'outline' | 'subtle' | 'transparent'
  /** Icon color theme */
  color?: 'blue' | 'red' | 'gray' | 'green' | 'yellow'
  /** Icon size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
  /** Icon content */
  children: ReactNode
  /** Element/component to render, e.g. react-router's Link (defaults to 'button') */
  component?: ElementType
  /** Destination when rendered as a router Link */
  to?: string
}

// ============================================================================
// Component
// ============================================================================

/**
 * ActionIcon - Custom action icon button component with TailwindCSS styling
 */
export const ActionIcon = forwardRef<HTMLButtonElement, ActionIconProps>(
  (
    {
      variant = 'subtle',
      color = 'gray',
      size = 'md',
      radius = 'md',
      children,
      className = '',
      disabled = false,
      type = 'button',
      component: Component = 'button',
      ...props
    },
    ref
  ): ReactElement => {
    // Base classes
    const baseClasses =
      'inline-flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2'

    // Size classes
    const sizeClasses =
      typeof size === 'number'
        ? { width: `${size}px`, height: `${size}px` }
        : {
            xs: 'w-6 h-6',
            sm: 'w-8 h-8',
            md: 'w-10 h-10',
            lg: 'w-12 h-12',
            xl: 'w-14 h-14',
          }[size]

    // Radius classes
    const radiusClasses = {
      xs: 'rounded-sm',
      sm: 'rounded',
      md: 'rounded-md',
      lg: 'rounded-lg',
      xl: 'rounded-xl',
      full: 'rounded-full',
    }

    // Variant and color classes
    const variantClasses = {
      filled: {
        blue: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 dark:bg-blue-500 dark:hover:bg-blue-600',
        red: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 dark:bg-red-500 dark:hover:bg-red-600',
        gray: 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500 dark:bg-gray-500 dark:hover:bg-gray-600',
        green:
          'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500 dark:bg-green-500 dark:hover:bg-green-600',
        yellow:
          'bg-yellow-600 text-white hover:bg-yellow-700 focus:ring-yellow-500 dark:bg-yellow-500 dark:hover:bg-yellow-600',
      },
      light: {
        blue: 'bg-blue-100 text-blue-700 hover:bg-blue-200 focus:ring-blue-500 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/50',
        red: 'bg-red-100 text-red-700 hover:bg-red-200 focus:ring-red-500 dark:bg-red-900/30 dark:text-red-300 dark:hover:bg-red-900/50',
        gray: 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-500 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700',
        green:
          'bg-green-100 text-green-700 hover:bg-green-200 focus:ring-green-500 dark:bg-green-900/30 dark:text-green-300 dark:hover:bg-green-900/50',
        yellow:
          'bg-yellow-100 text-yellow-700 hover:bg-yellow-200 focus:ring-yellow-500 dark:bg-yellow-900/30 dark:text-yellow-300 dark:hover:bg-yellow-900/50',
      },
      outline: {
        blue: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-50 focus:ring-blue-500 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-900/20',
        red: 'border-2 border-red-600 text-red-600 hover:bg-red-50 focus:ring-red-500 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-900/20',
        gray: 'border-2 border-gray-600 text-gray-600 hover:bg-gray-50 focus:ring-gray-500 dark:border-gray-400 dark:text-gray-400 dark:hover:bg-gray-800',
        green:
          'border-2 border-green-600 text-green-600 hover:bg-green-50 focus:ring-green-500 dark:border-green-400 dark:text-green-400 dark:hover:bg-green-900/20',
        yellow:
          'border-2 border-yellow-600 text-yellow-600 hover:bg-yellow-50 focus:ring-yellow-500 dark:border-yellow-400 dark:text-yellow-400 dark:hover:bg-yellow-900/20',
      },
      subtle: {
        blue: 'text-blue-600 hover:bg-blue-50 focus:ring-blue-500 dark:text-blue-400 dark:hover:bg-blue-900/20',
        red: 'text-red-600 hover:bg-red-50 focus:ring-red-500 dark:text-red-400 dark:hover:bg-red-900/20',
        gray: 'text-gray-600 hover:bg-gray-100 focus:ring-gray-500 dark:text-gray-400 dark:hover:bg-gray-800',
        green:
          'text-green-600 hover:bg-green-50 focus:ring-green-500 dark:text-green-400 dark:hover:bg-green-900/20',
        yellow:
          'text-yellow-600 hover:bg-yellow-50 focus:ring-yellow-500 dark:text-yellow-400 dark:hover:bg-yellow-900/20',
      },
      transparent: {
        blue: 'text-blue-600 hover:bg-blue-50/50 focus:ring-blue-500 dark:text-blue-400 dark:hover:bg-blue-900/10',
        red: 'text-red-600 hover:bg-red-50/50 focus:ring-red-500 dark:text-red-400 dark:hover:bg-red-900/10',
        gray: 'text-gray-600 hover:bg-gray-100/50 focus:ring-gray-500 dark:text-gray-400 dark:hover:bg-gray-800/50',
        green:
          'text-green-600 hover:bg-green-50/50 focus:ring-green-500 dark:text-green-400 dark:hover:bg-green-900/10',
        yellow:
          'text-yellow-600 hover:bg-yellow-50/50 focus:ring-yellow-500 dark:text-yellow-400 dark:hover:bg-yellow-900/10',
      },
    }

    const disabledClasses = 'opacity-50 cursor-not-allowed'

    const classes = [
      baseClasses,
      typeof sizeClasses === 'string' ? sizeClasses : '',
      radiusClasses[radius],
      variantClasses[variant][color],
      disabled ? disabledClasses : '',
      className,
    ].join(' ')

    const style: CSSProperties | undefined =
      typeof size === 'number'
        ? { width: `${size}px`, height: `${size}px` }
        : undefined

    return (
      <Component
        ref={ref}
        className={classes}
        style={style}
        {...(Component === 'button'
          ? { type, disabled }
          : { 'aria-disabled': disabled || undefined })}
        {...props}
      >
        {children}
      </Component>
    )
  }
)

ActionIcon.displayName = 'ActionIcon'
