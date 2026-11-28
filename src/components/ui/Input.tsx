import type { InputHTMLAttributes, ReactElement, ReactNode } from 'react'
import { forwardRef } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size'
> {
  /** Input size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Error state */
  error?: boolean
  /** Content rendered inside the input on the right (e.g. a hint icon) */
  rightSection?: ReactNode
}

// ============================================================================
// Component
// ============================================================================

/**
 * Input - Basic input component with TailwindCSS styling
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      size = 'md',
      radius = 'md',
      error = false,
      className = '',
      disabled = false,
      rightSection,
      ...props
    },
    ref
  ): ReactElement => {
    // Size classes
    const sizeClasses = {
      xs: 'px-2 py-1 text-xs',
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-5 py-2.5 text-lg',
      xl: 'px-6 py-3 text-xl',
    }

    // Radius classes
    const radiusClasses = {
      xs: 'rounded-sm',
      sm: 'rounded',
      md: 'rounded-md',
      lg: 'rounded-lg',
      xl: 'rounded-xl',
    }

    const baseClasses =
      'w-full border transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0'
    const normalClasses =
      'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-blue-500 focus:border-blue-500'
    const errorClasses =
      'border-red-500 dark:border-red-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-red-500 focus:border-red-500'
    const disabledClasses =
      'opacity-50 cursor-not-allowed bg-gray-100 dark:bg-gray-900'

    const inputClasses = [
      baseClasses,
      error ? errorClasses : normalClasses,
      sizeClasses[size],
      radiusClasses[radius],
      disabled ? disabledClasses : '',
      rightSection ? 'pr-7' : className,
    ].join(' ')

    const input = (
      <input
        ref={ref}
        className={inputClasses}
        disabled={disabled}
        {...props}
      />
    )

    if (!rightSection) return input

    // With a right section, the caller's layout classes (width, margins) go on the wrapper
    return (
      <div className={`relative inline-flex items-center ${className}`}>
        {input}
        <div className='absolute right-2 top-1/2 -translate-y-1/2 flex items-center'>
          {rightSection}
        </div>
      </div>
    )
  }
)

Input.displayName = 'Input'
