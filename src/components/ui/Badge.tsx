import type { ReactNode, HTMLAttributes, ReactElement } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Badge variant style */
  variant?: 'filled' | 'light' | 'outline' | 'dot'
  /** Badge color theme */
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
  /** Badge size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
  /** Content to display on the left side */
  leftSection?: ReactNode
  /** Badge content */
  children: ReactNode
}

// ============================================================================
// Component
// ============================================================================

/**
 * Badge - Custom badge component with TailwindCSS styling
 */
export const Badge = ({
  variant = 'light',
  color = 'blue',
  size = 'md',
  radius = 'md',
  leftSection,
  children,
  className = '',
  ...props
}: BadgeProps): ReactElement => {
  // Base classes - Mantine uses font-weight: 500
  const baseClasses =
    'inline-flex items-center justify-center font-medium whitespace-nowrap'

  // Size classes - Matching Mantine's exact heights
  // Mantine badge heights: xs=16px, sm=18px, md=20px, lg=26px, xl=32px
  const sizeClasses = {
    xs: 'h-[1rem] px-[0.375rem] text-[0.625rem] leading-[1rem]',
    sm: 'h-[1.125rem] px-[0.4375rem] text-[0.6875rem] leading-[1.125rem]',
    md: 'h-[1.25rem] px-[0.625rem] text-[0.75rem] leading-[1.25rem]',
    lg: 'h-[1.625rem] px-[0.75rem] text-[0.875rem] leading-[1.625rem]',
    xl: 'h-[2rem] px-[1rem] text-base leading-[2rem]',
  }

  // Radius classes - Matching Mantine's exact values
  const radiusClasses = {
    xs: 'rounded-[0.125rem]',
    sm: 'rounded-[0.25rem]',
    md: 'rounded-[0.5rem]',
    lg: 'rounded-[1rem]',
    xl: 'rounded-[2rem]',
    full: 'rounded-[62.4375rem]', // Mantine uses 999rem for full
  }

  // Variant and color classes - Matching Mantine's exact colors
  const variantClasses = {
    filled: {
      blue: 'bg-[#228be6] text-white dark:bg-[#1971c2]',
      red: 'bg-[#fa5252] text-white dark:bg-[#c92a2a]',
      gray: 'bg-[#868e96] text-white dark:bg-[#495057]',
      green: 'bg-[#40c057] text-white dark:bg-[#2f9e44]',
      yellow: 'bg-[#fab005] text-white dark:bg-[#e67700]',
      purple: 'bg-[#be4bdb] text-white dark:bg-[#862e9c]',
      pink: 'bg-[#e64980] text-white dark:bg-[#a61e4d]',
      grape: 'bg-[#be4bdb] text-white dark:bg-[#862e9c]',
      violet: 'bg-[#7950f2] text-white dark:bg-[#5f3dc4]',
      indigo: 'bg-[#4c6ef5] text-white dark:bg-[#364fc7]',
      cyan: 'bg-[#15aabf] text-white dark:bg-[#0b7285]',
      teal: 'bg-[#12b886] text-white dark:bg-[#087f5b]',
      lime: 'bg-[#82c91e] text-white dark:bg-[#5c940d]',
      orange: 'bg-[#fd7e14] text-white dark:bg-[#d9480f]',
    },
    light: {
      blue: 'bg-[#228be6]/10 text-[#228be6] dark:bg-[#228be6]/15 dark:text-[#74c0fc]',
      red: 'bg-[#fa5252]/10 text-[#fa5252] dark:bg-[#fa5252]/15 dark:text-[#ffa8a8]',
      gray: 'bg-[#868e96]/10 text-[#868e96] dark:bg-[#868e96]/15 dark:text-[#ced4da]',
      green:
        'bg-[#40c057]/10 text-[#40c057] dark:bg-[#40c057]/15 dark:text-[#8ce99a]',
      yellow:
        'bg-[#fab005]/10 text-[#fab005] dark:bg-[#fab005]/15 dark:text-[#ffe066]',
      purple:
        'bg-[#be4bdb]/10 text-[#be4bdb] dark:bg-[#be4bdb]/15 dark:text-[#e599f7]',
      pink: 'bg-[#e64980]/10 text-[#e64980] dark:bg-[#e64980]/15 dark:text-[#faa2c1]',
      grape:
        'bg-[#be4bdb]/10 text-[#be4bdb] dark:bg-[#be4bdb]/15 dark:text-[#e599f7]',
      violet:
        'bg-[#7950f2]/10 text-[#7950f2] dark:bg-[#7950f2]/15 dark:text-[#b197fc]',
      indigo:
        'bg-[#4c6ef5]/10 text-[#4c6ef5] dark:bg-[#4c6ef5]/15 dark:text-[#91a7ff]',
      cyan: 'bg-[#15aabf]/10 text-[#15aabf] dark:bg-[#15aabf]/15 dark:text-[#66d9e8]',
      teal: 'bg-[#12b886]/10 text-[#12b886] dark:bg-[#12b886]/15 dark:text-[#63e6be]',
      lime: 'bg-[#82c91e]/10 text-[#82c91e] dark:bg-[#82c91e]/15 dark:text-[#c0eb75]',
      orange:
        'bg-[#fd7e14]/10 text-[#fd7e14] dark:bg-[#fd7e14]/15 dark:text-[#ffc078]',
    },
    outline: {
      blue: 'border border-[#228be6] text-[#228be6] bg-transparent dark:border-[#74c0fc] dark:text-[#74c0fc]',
      red: 'border border-[#fa5252] text-[#fa5252] bg-transparent dark:border-[#ffa8a8] dark:text-[#ffa8a8]',
      gray: 'border border-[#868e96] text-[#868e96] bg-transparent dark:border-[#ced4da] dark:text-[#ced4da]',
      green:
        'border border-[#40c057] text-[#40c057] bg-transparent dark:border-[#8ce99a] dark:text-[#8ce99a]',
      yellow:
        'border border-[#fab005] text-[#fab005] bg-transparent dark:border-[#ffe066] dark:text-[#ffe066]',
      purple:
        'border border-[#be4bdb] text-[#be4bdb] bg-transparent dark:border-[#e599f7] dark:text-[#e599f7]',
      pink: 'border border-[#e64980] text-[#e64980] bg-transparent dark:border-[#faa2c1] dark:text-[#faa2c1]',
      grape:
        'border border-[#be4bdb] text-[#be4bdb] bg-transparent dark:border-[#e599f7] dark:text-[#e599f7]',
      violet:
        'border border-[#7950f2] text-[#7950f2] bg-transparent dark:border-[#b197fc] dark:text-[#b197fc]',
      indigo:
        'border border-[#4c6ef5] text-[#4c6ef5] bg-transparent dark:border-[#91a7ff] dark:text-[#91a7ff]',
      cyan: 'border border-[#15aabf] text-[#15aabf] bg-transparent dark:border-[#66d9e8] dark:text-[#66d9e8]',
      teal: 'border border-[#12b886] text-[#12b886] bg-transparent dark:border-[#63e6be] dark:text-[#63e6be]',
      lime: 'border border-[#82c91e] text-[#82c91e] bg-transparent dark:border-[#c0eb75] dark:text-[#c0eb75]',
      orange:
        'border border-[#fd7e14] text-[#fd7e14] bg-transparent dark:border-[#ffc078] dark:text-[#ffc078]',
    },
    dot: {
      blue: 'bg-[#228be6]/10 text-[#228be6] dark:bg-[#228be6]/15 dark:text-[#74c0fc] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#228be6] before:mr-[0.375rem] dark:before:bg-[#74c0fc]',
      red: 'bg-[#fa5252]/10 text-[#fa5252] dark:bg-[#fa5252]/15 dark:text-[#ffa8a8] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#fa5252] before:mr-[0.375rem] dark:before:bg-[#ffa8a8]',
      gray: 'bg-[#868e96]/10 text-[#868e96] dark:bg-[#868e96]/15 dark:text-[#ced4da] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#868e96] before:mr-[0.375rem] dark:before:bg-[#ced4da]',
      green:
        'bg-[#40c057]/10 text-[#40c057] dark:bg-[#40c057]/15 dark:text-[#8ce99a] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#40c057] before:mr-[0.375rem] dark:before:bg-[#8ce99a]',
      yellow:
        'bg-[#fab005]/10 text-[#fab005] dark:bg-[#fab005]/15 dark:text-[#ffe066] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#fab005] before:mr-[0.375rem] dark:before:bg-[#ffe066]',
      purple:
        'bg-[#be4bdb]/10 text-[#be4bdb] dark:bg-[#be4bdb]/15 dark:text-[#e599f7] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#be4bdb] before:mr-[0.375rem] dark:before:bg-[#e599f7]',
      pink: 'bg-[#e64980]/10 text-[#e64980] dark:bg-[#e64980]/15 dark:text-[#faa2c1] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#e64980] before:mr-[0.375rem] dark:before:bg-[#faa2c1]',
      grape:
        'bg-[#be4bdb]/10 text-[#be4bdb] dark:bg-[#be4bdb]/15 dark:text-[#e599f7] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#be4bdb] before:mr-[0.375rem] dark:before:bg-[#e599f7]',
      violet:
        'bg-[#7950f2]/10 text-[#7950f2] dark:bg-[#7950f2]/15 dark:text-[#b197fc] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#7950f2] before:mr-[0.375rem] dark:before:bg-[#b197fc]',
      indigo:
        'bg-[#4c6ef5]/10 text-[#4c6ef5] dark:bg-[#4c6ef5]/15 dark:text-[#91a7ff] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#4c6ef5] before:mr-[0.375rem] dark:before:bg-[#91a7ff]',
      cyan: 'bg-[#15aabf]/10 text-[#15aabf] dark:bg-[#15aabf]/15 dark:text-[#66d9e8] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#15aabf] before:mr-[0.375rem] dark:before:bg-[#66d9e8]',
      teal: 'bg-[#12b886]/10 text-[#12b886] dark:bg-[#12b886]/15 dark:text-[#63e6be] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#12b886] before:mr-[0.375rem] dark:before:bg-[#63e6be]',
      lime: 'bg-[#82c91e]/10 text-[#82c91e] dark:bg-[#82c91e]/15 dark:text-[#c0eb75] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#82c91e] before:mr-[0.375rem] dark:before:bg-[#c0eb75]',
      orange:
        'bg-[#fd7e14]/10 text-[#fd7e14] dark:bg-[#fd7e14]/15 dark:text-[#ffc078] before:content-[""] before:w-[0.375rem] before:h-[0.375rem] before:rounded-full before:bg-[#fd7e14] before:mr-[0.375rem] dark:before:bg-[#ffc078]',
    },
  }

  const classes = [
    baseClasses,
    sizeClasses[size],
    radiusClasses[radius],
    variantClasses[variant][color],
    className,
  ].join(' ')

  return (
    <span className={classes} {...props}>
      {leftSection && (
        <span className='mr-1 inline-flex items-center'>{leftSection}</span>
      )}
      {children}
    </span>
  )
}
