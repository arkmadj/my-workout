import { forwardRef, useState } from 'react'

export interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  /** Image source URL */
  src: string
  /** Alt text for the image */
  alt: string
  /** Image width */
  width?: number | string
  /** Image height */
  height?: number | string
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
  /** Fit mode */
  fit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down'
  /** Placeholder to show while loading */
  placeholder?: React.ReactNode
  /** Fallback to show on error */
  fallback?: React.ReactNode
}

const radiusMap = {
  xs: 'rounded-sm',
  sm: 'rounded',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
}

const fitMap = {
  contain: 'object-contain',
  cover: 'object-cover',
  fill: 'object-fill',
  none: 'object-none',
  'scale-down': 'object-scale-down',
}

export const Image = forwardRef<HTMLImageElement, ImageProps>(
  (
    {
      src,
      alt,
      width,
      height,
      radius = 'sm',
      fit = 'cover',
      placeholder,
      fallback,
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    // Numeric radii are inline: Tailwind can't generate classes built at runtime
    const radiusClass = typeof radius === 'number' ? '' : radiusMap[radius]
    const radiusStyle =
      typeof radius === 'number' ? { borderRadius: radius } : {}

    if (error && fallback) {
      return <>{fallback}</>
    }

    return (
      <div
        className={`relative inline-block ${radiusClass}`}
        style={{
          width: typeof width === 'number' ? `${width}px` : width,
          height: typeof height === 'number' ? `${height}px` : height,
          ...radiusStyle,
          ...style,
        }}
      >
        {loading && placeholder && (
          <div className='absolute inset-0 flex items-center justify-center'>
            {placeholder}
          </div>
        )}
        <img
          ref={ref}
          src={src}
          alt={alt}
          className={`${fitMap[fit]} ${radiusClass} ${loading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300 ${className}`}
          style={{
            width: typeof width === 'number' ? `${width}px` : width,
            height: typeof height === 'number' ? `${height}px` : height,
            ...radiusStyle,
          }}
          onLoad={() => setLoading(false)}
          onError={() => {
            setLoading(false)
            setError(true)
          }}
          {...props}
        />
      </div>
    )
  }
)

Image.displayName = 'Image'
