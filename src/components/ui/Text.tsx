import type {
  ReactNode,
  HTMLAttributes,
  ReactElement,
  CSSProperties,
} from 'react'
import { theme, type Theme } from '@/utils/theme'

// ============================================================================
// Types
// ============================================================================

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
type FontWeight = number | 'normal' | 'medium' | 'semibold' | 'bold'
type Align = 'left' | 'center' | 'right'

export interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
  /** Text content */
  children?: ReactNode
  /** Text size */
  size?: Size
  /** Font size (alias for size; any CSS value is applied inline) */
  fz?: Size | string
  /** Font weight */
  fw?: FontWeight
  /** Font weight (alias for fw) */
  weight?: FontWeight
  /** Text color: a preset name or any CSS color */
  color?: 'dimmed' | 'blue' | 'red' | 'gray' | 'green' | 'yellow' | string
  /** Text color (alias for color) */
  c?: 'dimmed' | 'blue' | 'red' | 'gray' | 'green' | 'yellow' | string
  /** Font style */
  fs?: 'normal' | 'italic'
  /** Text transform */
  tt?: 'uppercase' | 'lowercase' | 'capitalize' | 'none'
  /** Text alignment */
  align?: Align
  /** Text alignment (alias for align) */
  ta?: Align
  /** Margin top */
  mt?: Size
  /** Margin bottom */
  mb?: Size
  /** HTML element to render */
  component?: 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  /** Render as an inline <span> (shorthand for component='span') */
  span?: boolean
  /** Inherit font size/weight/color from the parent */
  inherit?: boolean
  /** Truncate overflowing text with an ellipsis */
  truncate?: boolean
  /** Limit text to specified number of lines */
  lineClamp?: number
  /** 'gradient' renders gradient-filled text using `gradient` */
  variant?: 'text' | 'gradient'
  /** Gradient used when variant='gradient' */
  gradient?: { from: string; to: string; deg?: number }
  /** Inline styles (Mantine compatibility) */
  sx?: CSSProperties | ((theme: Theme) => CSSProperties)
}

// ============================================================================
// Constants
// ============================================================================

const SIZE_CLASSES: Record<Size, string> = {
  xs: 'text-[0.75rem] leading-[1.5]', // 12px
  sm: 'text-[0.875rem] leading-[1.5]', // 14px
  md: 'text-[1rem] leading-[1.5]', // 16px
  lg: 'text-[1.125rem] leading-[1.5]', // 18px
  xl: 'text-[1.25rem] leading-[1.5]', // 20px
}

const WEIGHT_CLASSES: Record<Exclude<FontWeight, number>, string> = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
}

const PRESET_COLORS: Record<string, string> = {
  dimmed: 'text-[#868e96] dark:text-[#909296]',
  blue: 'text-[#228be6] dark:text-[#74c0fc]',
  red: 'text-[#fa5252] dark:text-[#ffa8a8]',
  gray: 'text-[#868e96] dark:text-[#909296]',
  green: 'text-[#40c057] dark:text-[#8ce99a]',
  yellow: 'text-[#fab005] dark:text-[#ffe066]',
}

const ALIGN_CLASSES: Record<Align, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

const MT_CLASSES: Record<Size, string> = {
  xs: 'mt-[0.625rem]',
  sm: 'mt-[0.75rem]',
  md: 'mt-[1rem]',
  lg: 'mt-[1.25rem]',
  xl: 'mt-[2rem]',
}

const MB_CLASSES: Record<Size, string> = {
  xs: 'mb-[0.625rem]',
  sm: 'mb-[0.75rem]',
  md: 'mb-[1rem]',
  lg: 'mb-[1.25rem]',
  xl: 'mb-[2rem]',
}

const isSize = (value: unknown): value is Size =>
  typeof value === 'string' && value in SIZE_CLASSES

// ============================================================================
// Component
// ============================================================================

/**
 * Text - Custom text component with TailwindCSS styling (Mantine-compatible API)
 *
 * Arbitrary values (custom colors, numeric weights, CSS font sizes) are applied
 * as inline styles, because Tailwind cannot generate classes built at runtime.
 */
export const Text = ({
  children,
  size,
  fz,
  fw,
  weight,
  color,
  c,
  fs,
  tt,
  align,
  ta,
  mt,
  mb,
  component,
  span = false,
  inherit = false,
  truncate = false,
  lineClamp,
  variant = 'text',
  gradient,
  sx,
  className = '',
  style,
  ...props
}: TextProps): ReactElement => {
  const Component = component ?? (span ? 'span' : 'p')
  const textAlign = ta ?? align
  const resolvedSize = size ?? (isSize(fz) ? fz : 'md')
  const fontWeight = fw ?? weight
  const textColor = c ?? color
  const isGradient = variant === 'gradient' && gradient !== undefined

  const classes = [
    inherit ? '' : SIZE_CLASSES[resolvedSize],
    typeof fontWeight === 'string'
      ? WEIGHT_CLASSES[fontWeight]
      : inherit
        ? ''
        : 'font-normal',
    textColor && textColor in PRESET_COLORS
      ? PRESET_COLORS[textColor]
      : inherit || textColor || isGradient
        ? ''
        : 'text-black dark:text-white',
    textAlign ? ALIGN_CLASSES[textAlign] : '',
    fs === 'italic' ? 'italic' : '',
    tt === 'uppercase'
      ? 'uppercase'
      : tt === 'lowercase'
        ? 'lowercase'
        : tt === 'capitalize'
          ? 'capitalize'
          : '',
    mt ? MT_CLASSES[mt] : '',
    mb ? MB_CLASSES[mb] : '',
    truncate ? 'truncate' : '',
    lineClamp ? 'overflow-hidden' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const sxStyles = typeof sx === 'function' ? sx(theme) : sx

  const inlineStyle: CSSProperties = {
    ...(typeof fontWeight === 'number' ? { fontWeight } : {}),
    ...(textColor && !(textColor in PRESET_COLORS) ? { color: textColor } : {}),
    ...(fz && !isSize(fz) ? { fontSize: fz } : {}),
    ...(isGradient
      ? {
          backgroundImage: `linear-gradient(${gradient.deg ?? 45}deg, ${gradient.from}, ${gradient.to})`,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        }
      : {}),
    ...(lineClamp
      ? {
          display: '-webkit-box',
          WebkitLineClamp: lineClamp,
          WebkitBoxOrient: 'vertical' as const,
        }
      : {}),
    ...sxStyles,
    ...style,
  }

  return (
    <Component className={classes} style={inlineStyle} {...props}>
      {children}
    </Component>
  )
}
