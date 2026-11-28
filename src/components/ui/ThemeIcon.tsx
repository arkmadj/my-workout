import type {
  ReactNode,
  HTMLAttributes,
  ReactElement,
  CSSProperties,
} from 'react'

// ============================================================================
// Types
// ============================================================================

export interface ThemeIconProps extends HTMLAttributes<HTMLDivElement> {
  /** Icon content */
  children: ReactNode
  /** Icon variant style */
  variant?: 'filled' | 'light' | 'outline'
  /** Icon color theme */
  color?:
    | 'blue'
    | 'red'
    | 'gray'
    | 'green'
    | 'yellow'
    | 'purple'
    | 'pink'
    | 'grape'
    | 'violet'
    | 'indigo'
    | 'cyan'
    | 'teal'
    | 'lime'
    | 'orange'
  /** Icon size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
}

// ============================================================================
// Component
// ============================================================================

/**
 * ThemeIcon - Themed icon container component with TailwindCSS styling
 */
export const ThemeIcon = ({
  children,
  variant = 'filled',
  color = 'blue',
  size = 'md',
  radius = 'md',
  className = '',
  ...props
}: ThemeIconProps): ReactElement => {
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
      blue: 'bg-blue-600 text-white dark:bg-blue-500',
      red: 'bg-red-600 text-white dark:bg-red-500',
      gray: 'bg-gray-600 text-white dark:bg-gray-500',
      green: 'bg-green-600 text-white dark:bg-green-500',
      yellow: 'bg-yellow-600 text-white dark:bg-yellow-500',
      purple: 'bg-purple-600 text-white dark:bg-purple-500',
      pink: 'bg-pink-600 text-white dark:bg-pink-500',
      grape: 'bg-fuchsia-600 text-white dark:bg-fuchsia-500',
      violet: 'bg-violet-600 text-white dark:bg-violet-500',
      indigo: 'bg-indigo-600 text-white dark:bg-indigo-500',
      cyan: 'bg-cyan-600 text-white dark:bg-cyan-500',
      teal: 'bg-teal-600 text-white dark:bg-teal-500',
      lime: 'bg-lime-600 text-white dark:bg-lime-500',
      orange: 'bg-orange-600 text-white dark:bg-orange-500',
    },
    light: {
      blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
      red: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
      gray: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
      green:
        'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
      yellow:
        'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
      purple:
        'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
      pink: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
      grape:
        'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/30 dark:text-fuchsia-300',
      violet:
        'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
      indigo:
        'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300',
      cyan: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
      teal: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
      lime: 'bg-lime-100 text-lime-700 dark:bg-lime-900/30 dark:text-lime-300',
      orange:
        'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
    },
    outline: {
      blue: 'border-2 border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400',
      red: 'border-2 border-red-600 text-red-600 dark:border-red-400 dark:text-red-400',
      gray: 'border-2 border-gray-600 text-gray-600 dark:border-gray-400 dark:text-gray-400',
      green:
        'border-2 border-green-600 text-green-600 dark:border-green-400 dark:text-green-400',
      yellow:
        'border-2 border-yellow-600 text-yellow-600 dark:border-yellow-400 dark:text-yellow-400',
      purple:
        'border-2 border-purple-600 text-purple-600 dark:border-purple-400 dark:text-purple-400',
      pink: 'border-2 border-pink-600 text-pink-600 dark:border-pink-400 dark:text-pink-400',
      grape:
        'border-2 border-fuchsia-600 text-fuchsia-600 dark:border-fuchsia-400 dark:text-fuchsia-400',
      violet:
        'border-2 border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400',
      indigo:
        'border-2 border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400',
      cyan: 'border-2 border-cyan-600 text-cyan-600 dark:border-cyan-400 dark:text-cyan-400',
      teal: 'border-2 border-teal-600 text-teal-600 dark:border-teal-400 dark:text-teal-400',
      lime: 'border-2 border-lime-600 text-lime-600 dark:border-lime-400 dark:text-lime-400',
      orange:
        'border-2 border-orange-600 text-orange-600 dark:border-orange-400 dark:text-orange-400',
    },
  }

  const baseClasses = 'inline-flex items-center justify-center'

  const classes = [
    baseClasses,
    typeof sizeClasses === 'string' ? sizeClasses : '',
    radiusClasses[radius],
    variantClasses[variant][color],
    className,
  ].join(' ')

  const style: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: `${size}px`, height: `${size}px` }
      : undefined

  return (
    <div className={classes} style={style} {...props}>
      {children}
    </div>
  )
}
