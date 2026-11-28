import type { ImgHTMLAttributes, ReactElement, CSSProperties } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface AvatarProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  'size'
> {
  /** Avatar image source */
  src?: string
  /** Alt text for the image */
  alt?: string
  /** Avatar size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
  /** Avatar color (for placeholder) */
  color?: 'blue' | 'red' | 'gray' | 'green' | 'yellow' | 'purple' | 'pink'
}

// ============================================================================
// Component
// ============================================================================

/**
 * Avatar - Custom avatar component with TailwindCSS styling
 */
export const Avatar = ({
  src,
  alt = 'Avatar',
  size = 'md',
  radius = 'full',
  color = 'blue',
  className = '',
  ...props
}: AvatarProps): ReactElement => {
  // Size classes
  const sizeClasses =
    typeof size === 'number'
      ? { width: `${size}px`, height: `${size}px` }
      : {
          xs: 'w-6 h-6',
          sm: 'w-8 h-8',
          md: 'w-10 h-10',
          lg: 'w-12 h-12',
          xl: 'w-16 h-16',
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

  // Color classes for placeholder
  const colorClasses = {
    blue: 'bg-blue-500 text-white',
    red: 'bg-red-500 text-white',
    gray: 'bg-gray-500 text-white',
    green: 'bg-green-500 text-white',
    yellow: 'bg-yellow-500 text-white',
    purple: 'bg-purple-500 text-white',
    pink: 'bg-pink-500 text-white',
  }

  const baseClasses = 'inline-flex items-center justify-center overflow-hidden'

  const classes = [
    baseClasses,
    typeof sizeClasses === 'string' ? sizeClasses : '',
    radiusClasses[radius],
    !src ? colorClasses[color] : '',
    className,
  ].join(' ')

  const style: CSSProperties | undefined =
    typeof size === 'number'
      ? { width: `${size}px`, height: `${size}px` }
      : undefined

  if (!src) {
    // Show placeholder with first letter of alt text
    const initial = alt.charAt(0).toUpperCase()
    return (
      <div className={classes} style={style}>
        <span className='text-sm font-medium'>{initial}</span>
      </div>
    )
  }

  return (
    <img src={src} alt={alt} className={classes} style={style} {...props} />
  )
}
