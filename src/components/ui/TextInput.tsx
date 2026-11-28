import type { InputHTMLAttributes, ReactNode, ReactElement } from 'react'
import { forwardRef, useId } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface TextInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size'
> {
  /** Input label */
  label?: ReactNode
  /** Input description */
  description?: ReactNode
  /** Error message */
  error?: ReactNode
  /** Icon on the left side */
  icon?: ReactNode
  /** Icon on the right side */
  rightSection?: ReactNode
  /** Input size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Required field indicator */
  withAsterisk?: boolean
}

// ============================================================================
// Component
// ============================================================================

/**
 * TextInput - Custom text input component with TailwindCSS styling
 */
export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      label,
      description,
      error,
      icon,
      rightSection,
      size = 'md',
      radius = 'md',
      withAsterisk = false,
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
    // Size classes - Matching Mantine's exact heights
    // Mantine input heights: xs=30px, sm=36px, md=42px, lg=50px, xl=60px
    const sizeClasses = {
      xs: 'h-[1.875rem] px-[0.625rem] text-xs',
      sm: 'h-[2.25rem] px-[0.75rem] text-sm',
      md: 'h-[2.625rem] px-[0.875rem] text-sm',
      lg: 'h-[3.125rem] px-[1rem] text-base',
      xl: 'h-[3.75rem] px-[1.25rem] text-base',
    }

    // Radius classes - Matching Mantine's exact values
    const radiusClasses = {
      xs: 'rounded-[0.125rem]',
      sm: 'rounded-[0.25rem]',
      md: 'rounded-[0.5rem]',
      lg: 'rounded-[1rem]',
      xl: 'rounded-[2rem]',
    }

    const baseClasses =
      'w-full border transition-colors duration-100 focus:outline-none'
    const normalClasses =
      'border-[#ced4da] dark:border-[#373a40] bg-white dark:bg-[#25262b] text-black dark:text-white placeholder:text-[#adb5bd] dark:placeholder:text-[#5c5f66] focus:border-[#228be6] dark:focus:border-[#228be6]'
    const errorClasses =
      'border-[#fa5252] dark:border-[#fa5252] bg-white dark:bg-[#25262b] text-black dark:text-white focus:border-[#fa5252] dark:focus:border-[#fa5252]'
    const disabledClasses =
      'opacity-60 cursor-not-allowed bg-[#f1f3f5] dark:bg-[#141517] text-[#909296] dark:text-[#5c5f66]'

    const inputClasses = [
      baseClasses,
      error ? errorClasses : normalClasses,
      sizeClasses[size],
      radiusClasses[radius],
      disabled ? disabledClasses : '',
      icon ? 'pl-10' : '',
      rightSection ? 'pr-10' : '',
      className,
    ].join(' ')

    return (
      <div className='w-full'>
        {label && (
          <label
            htmlFor={inputId}
            className='block text-sm font-medium text-black dark:text-white mb-[0.3125rem]'
          >
            {label}
            {withAsterisk && <span className='text-[#fa5252] ml-1'>*</span>}
          </label>
        )}

        {description && (
          <p
            id={descriptionId}
            className='text-xs text-[#868e96] dark:text-[#909296] mb-[0.3125rem] leading-[1.2]'
          >
            {description}
          </p>
        )}

        <div className='relative'>
          {icon && (
            <div className='absolute left-[0.75rem] top-1/2 -translate-y-1/2 text-[#868e96] dark:text-[#909296] flex items-center pointer-events-none'>
              {icon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={inputClasses}
            disabled={disabled}
            style={icon ? { paddingLeft: '2.25rem' } : {}}
            {...props}
          />

          {rightSection && (
            <div className='absolute right-[0.75rem] top-1/2 -translate-y-1/2 flex items-center'>
              {rightSection}
            </div>
          )}
        </div>

        {error && (
          <p
            id={errorId}
            className='text-xs text-[#fa5252] dark:text-[#fa5252] mt-[0.3125rem] leading-[1.2]'
          >
            {error}
          </p>
        )}
      </div>
    )
  }
)

TextInput.displayName = 'TextInput'
