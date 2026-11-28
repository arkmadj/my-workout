import type {
  ReactNode,
  ButtonHTMLAttributes,
  ReactElement,
  ElementType,
} from 'react'
import { forwardRef } from 'react'
import { getMarginStyles, type MarginProps } from './spacing'

// ============================================================================
// Types
// ============================================================================

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, MarginProps {
  /** Button variant style */
  variant?: 'filled' | 'light' | 'outline' | 'subtle' | 'default'
  /** Button color theme */
  color?: 'blue' | 'red' | 'gray' | 'green' | 'yellow'
  /** Button size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Full width button */
  fullWidth?: boolean
  /** Icon on the left side */
  leftIcon?: ReactNode
  /** Content to display on the left side (alias for leftIcon) */
  leftSection?: ReactNode
  /** Icon on the right side */
  rightIcon?: ReactNode
  /** Button content */
  children?: ReactNode
  /** Loading state */
  loading?: boolean
  /** Compact mode */
  compact?: boolean
  /** Element/component to render, e.g. react-router's Link (defaults to 'button') */
  component?: ElementType
  /** Destination when rendered as a router Link */
  to?: string
  /** Destination when rendered as an anchor */
  href?: string
  /** Anchor target */
  target?: string
}

// ============================================================================
// Component
// ============================================================================

/**
 * Button - Custom button component with TailwindCSS styling
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'filled',
      color = 'blue',
      size = 'md',
      radius = 'md',
      fullWidth = false,
      leftIcon,
      leftSection,
      rightIcon,
      children,
      className = '',
      disabled = false,
      loading = false,
      compact = false,
      type = 'button',
      component: Component = 'button',
      m,
      mt,
      mb,
      ml,
      mr,
      mx,
      my,
      style,
      ...props
    },
    ref
  ): ReactElement => {
    // Support both leftIcon and leftSection (leftSection takes precedence)
    const leftContent = leftSection || leftIcon
    // Base classes - Mantine uses font-weight: 600
    const baseClasses =
      'inline-flex items-center justify-center font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0 select-none'

    // Size classes - Matching Mantine's exact heights and padding
    // Mantine heights: xs=30px(1.875rem), sm=36px(2.25rem), md=42px(2.625rem), lg=50px(3.125rem), xl=60px(3.75rem)
    const sizeClasses = {
      xs: compact
        ? 'h-[1.625rem] px-[0.5rem] text-xs leading-[1.625rem]'
        : 'h-[1.875rem] px-[0.875rem] text-xs leading-[1.875rem]',
      sm: compact
        ? 'h-[1.875rem] px-[0.5rem] text-sm leading-[1.875rem]'
        : 'h-[2.25rem] px-[1.125rem] text-sm leading-[2.25rem]',
      md: compact
        ? 'h-[2.125rem] px-[0.875rem] text-sm leading-[2.125rem]'
        : 'h-[2.625rem] px-[1.375rem] text-sm leading-[2.625rem]',
      lg: compact
        ? 'h-[2.625rem] px-[1rem] text-base leading-[2.625rem]'
        : 'h-[3.125rem] px-[1.625rem] text-base leading-[3.125rem]',
      xl: compact
        ? 'h-[3.125rem] px-[1.25rem] text-base leading-[3.125rem]'
        : 'h-[3.75rem] px-[2rem] text-base leading-[3.75rem]',
    }

    // Radius classes - Matching Mantine's exact values
    // xs=2px(0.125rem), sm=4px(0.25rem), md=8px(0.5rem), lg=16px(1rem), xl=32px(2rem)
    const radiusClasses = {
      xs: 'rounded-[0.125rem]',
      sm: 'rounded-[0.25rem]',
      md: 'rounded-[0.5rem]',
      lg: 'rounded-[1rem]',
      xl: 'rounded-[2rem]',
    }

    // Variant and color classes - Matching Mantine's exact color system
    // Mantine uses shade 6 for filled in light mode, shade 8 in dark mode
    // Light variant uses 10% opacity in light mode, 15% in dark mode
    const variantClasses = {
      filled: {
        blue: 'bg-[#228be6] text-white hover:bg-[#1c7ed6] active:translate-y-[1px] focus:ring-[#228be6]/50 dark:bg-[#1971c2] dark:hover:bg-[#1864ab]',
        red: 'bg-[#fa5252] text-white hover:bg-[#f03e3e] active:translate-y-[1px] focus:ring-[#fa5252]/50 dark:bg-[#c92a2a] dark:hover:bg-[#a61e1e]',
        gray: 'bg-[#868e96] text-white hover:bg-[#6c757d] active:translate-y-[1px] focus:ring-[#868e96]/50 dark:bg-[#495057] dark:hover:bg-[#343a40]',
        green:
          'bg-[#40c057] text-white hover:bg-[#37b24d] active:translate-y-[1px] focus:ring-[#40c057]/50 dark:bg-[#2f9e44] dark:hover:bg-[#2b8a3e]',
        yellow:
          'bg-[#fab005] text-white hover:bg-[#f59f00] active:translate-y-[1px] focus:ring-[#fab005]/50 dark:bg-[#e67700] dark:hover:bg-[#d9480f]',
      },
      light: {
        blue: 'bg-[#228be6]/10 text-[#228be6] hover:bg-[#228be6]/[0.12] active:translate-y-[1px] focus:ring-[#228be6]/50 dark:bg-[#228be6]/15 dark:text-[#74c0fc] dark:hover:bg-[#228be6]/20',
        red: 'bg-[#fa5252]/10 text-[#fa5252] hover:bg-[#fa5252]/[0.12] active:translate-y-[1px] focus:ring-[#fa5252]/50 dark:bg-[#fa5252]/15 dark:text-[#ffa8a8] dark:hover:bg-[#fa5252]/20',
        gray: 'bg-[#868e96]/10 text-[#868e96] hover:bg-[#868e96]/[0.12] active:translate-y-[1px] focus:ring-[#868e96]/50 dark:bg-[#868e96]/15 dark:text-[#ced4da] dark:hover:bg-[#868e96]/20',
        green:
          'bg-[#40c057]/10 text-[#40c057] hover:bg-[#40c057]/[0.12] active:translate-y-[1px] focus:ring-[#40c057]/50 dark:bg-[#40c057]/15 dark:text-[#8ce99a] dark:hover:bg-[#40c057]/20',
        yellow:
          'bg-[#fab005]/10 text-[#fab005] hover:bg-[#fab005]/[0.12] active:translate-y-[1px] focus:ring-[#fab005]/50 dark:bg-[#fab005]/15 dark:text-[#ffe066] dark:hover:bg-[#fab005]/20',
      },
      outline: {
        blue: 'border border-[#228be6] text-[#228be6] hover:bg-[#228be6]/5 active:translate-y-[1px] focus:ring-[#228be6]/50 dark:border-[#74c0fc] dark:text-[#74c0fc] dark:hover:bg-[#228be6]/5',
        red: 'border border-[#fa5252] text-[#fa5252] hover:bg-[#fa5252]/5 active:translate-y-[1px] focus:ring-[#fa5252]/50 dark:border-[#ffa8a8] dark:text-[#ffa8a8] dark:hover:bg-[#fa5252]/5',
        gray: 'border border-[#868e96] text-[#868e96] hover:bg-[#868e96]/5 active:translate-y-[1px] focus:ring-[#868e96]/50 dark:border-[#ced4da] dark:text-[#ced4da] dark:hover:bg-[#868e96]/5',
        green:
          'border border-[#40c057] text-[#40c057] hover:bg-[#40c057]/5 active:translate-y-[1px] focus:ring-[#40c057]/50 dark:border-[#8ce99a] dark:text-[#8ce99a] dark:hover:bg-[#40c057]/5',
        yellow:
          'border border-[#fab005] text-[#fab005] hover:bg-[#fab005]/5 active:translate-y-[1px] focus:ring-[#fab005]/50 dark:border-[#ffe066] dark:text-[#ffe066] dark:hover:bg-[#fab005]/5',
      },
      subtle: {
        blue: 'text-[#228be6] hover:bg-[#228be6]/10 active:translate-y-[1px] focus:ring-[#228be6]/50 dark:text-[#74c0fc] dark:hover:bg-[#228be6]/15',
        red: 'text-[#fa5252] hover:bg-[#fa5252]/10 active:translate-y-[1px] focus:ring-[#fa5252]/50 dark:text-[#ffa8a8] dark:hover:bg-[#fa5252]/15',
        gray: 'text-[#868e96] hover:bg-[#868e96]/10 active:translate-y-[1px] focus:ring-[#868e96]/50 dark:text-[#ced4da] dark:hover:bg-[#868e96]/15',
        green:
          'text-[#40c057] hover:bg-[#40c057]/10 active:translate-y-[1px] focus:ring-[#40c057]/50 dark:text-[#8ce99a] dark:hover:bg-[#40c057]/15',
        yellow:
          'text-[#fab005] hover:bg-[#fab005]/10 active:translate-y-[1px] focus:ring-[#fab005]/50 dark:text-[#ffe066] dark:hover:bg-[#fab005]/15',
      },
      default: {
        blue: 'bg-[#f1f3f5] text-black hover:bg-[#e9ecef] active:translate-y-[1px] focus:ring-gray-500 dark:bg-[#373a40] dark:text-white dark:hover:bg-[#2c2e33]',
        red: 'bg-[#f1f3f5] text-black hover:bg-[#e9ecef] active:translate-y-[1px] focus:ring-gray-500 dark:bg-[#373a40] dark:text-white dark:hover:bg-[#2c2e33]',
        gray: 'bg-[#f1f3f5] text-black hover:bg-[#e9ecef] active:translate-y-[1px] focus:ring-gray-500 dark:bg-[#373a40] dark:text-white dark:hover:bg-[#2c2e33]',
        green:
          'bg-[#f1f3f5] text-black hover:bg-[#e9ecef] active:translate-y-[1px] focus:ring-gray-500 dark:bg-[#373a40] dark:text-white dark:hover:bg-[#2c2e33]',
        yellow:
          'bg-[#f1f3f5] text-black hover:bg-[#e9ecef] active:translate-y-[1px] focus:ring-gray-500 dark:bg-[#373a40] dark:text-white dark:hover:bg-[#2c2e33]',
      },
    }

    const disabledClasses = 'opacity-50 cursor-not-allowed'
    const widthClasses = fullWidth ? 'w-full' : ''

    const classes = [
      baseClasses,
      sizeClasses[size],
      radiusClasses[radius],
      variantClasses[variant][color],
      disabled || loading ? disabledClasses : '',
      widthClasses,
      className,
    ].join(' ')

    return (
      <Component
        ref={ref}
        className={classes}
        style={{ ...getMarginStyles({ m, mt, mb, ml, mr, mx, my }), ...style }}
        {...(Component === 'button'
          ? { type, disabled: disabled || loading }
          : { 'aria-disabled': disabled || loading || undefined })}
        {...props}
      >
        {loading && (
          <svg
            className='animate-spin -ml-1 mr-2 h-4 w-4'
            xmlns='http://www.w3.org/2000/svg'
            fill='none'
            viewBox='0 0 24 24'
          >
            <circle
              className='opacity-25'
              cx='12'
              cy='12'
              r='10'
              stroke='currentColor'
              strokeWidth='4'
            ></circle>
            <path
              className='opacity-75'
              fill='currentColor'
              d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
            ></path>
          </svg>
        )}
        {!loading && leftContent && <span className='mr-2'>{leftContent}</span>}
        {children}
        {!loading && rightIcon && <span className='ml-2'>{rightIcon}</span>}
      </Component>
    )
  }
)

Button.displayName = 'Button'
