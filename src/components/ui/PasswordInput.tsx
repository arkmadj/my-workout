import type { InputHTMLAttributes, ReactNode, ReactElement } from 'react'
import { forwardRef, useId, useState } from 'react'
import { IconEye, IconEyeOff } from '@tabler/icons-react'

// ============================================================================
// Types
// ============================================================================

export interface PasswordInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'type'
> {
  /** Input label */
  label?: ReactNode
  /** Input description */
  description?: ReactNode
  /** Error message */
  error?: ReactNode
  /** Input size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Required field indicator */
  withAsterisk?: boolean
  /** Icon on the left side */
  icon?: ReactNode
}

// ============================================================================
// Component
// ============================================================================

/**
 * PasswordInput - Custom password input component with TailwindCSS styling
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      label,
      description,
      error,
      size = 'md',
      radius = 'md',
      withAsterisk = false,
      icon,
      className = '',
      disabled = false,
      id,
      ...props
    },
    ref
  ): ReactElement => {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const errorId = `${inputId}-error`
    const descriptionId = `${inputId}-description`
    const describedBy =
      [error ? errorId : null, description ? descriptionId : null]
        .filter(Boolean)
        .join(' ') || undefined
    const [visible, setVisible] = useState(false)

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
      'pr-10',
      icon ? 'pl-10' : '',
      className,
    ].join(' ')

    return (
      <div className='w-full'>
        {label && (
          <label
            htmlFor={inputId}
            className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'
          >
            {label}
            {withAsterisk && <span className='text-red-500 ml-1'>*</span>}
          </label>
        )}

        {description && (
          <p
            id={descriptionId}
            className='text-xs text-gray-500 dark:text-gray-400 mb-1'
          >
            {description}
          </p>
        )}

        <div className='relative'>
          {icon && (
            <div className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 flex items-center pointer-events-none'>
              {icon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            type={visible ? 'text' : 'password'}
            className={inputClasses}
            disabled={disabled}
            {...props}
          />

          <button
            type='button'
            onClick={() => setVisible(!visible)}
            className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors'
            tabIndex={-1}
          >
            {visible ? <IconEyeOff size={18} /> : <IconEye size={18} />}
          </button>
        </div>

        {error && (
          <p
            id={errorId}
            className='text-xs text-red-500 dark:text-red-400 mt-1'
          >
            {error}
          </p>
        )}
      </div>
    )
  }
)

PasswordInput.displayName = 'PasswordInput'
