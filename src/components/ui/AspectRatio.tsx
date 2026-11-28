import type { ReactNode, CSSProperties } from 'react'
import { forwardRef } from 'react'

// ============================================================================
// Types
// ============================================================================

export interface AspectRatioProps {
  /** Content to render inside the aspect ratio container */
  children: ReactNode
  /** Aspect ratio (width / height), e.g., 16/9 */
  ratio: number
  /** Additional CSS classes */
  className?: string
  /** Additional inline styles */
  style?: CSSProperties
}

// ============================================================================
// Component
// ============================================================================

/**
 * AspectRatio - Maintains a specific aspect ratio for its content
 *
 * @example
 * ```tsx
 * <AspectRatio ratio={16/9}>
 *   <video src="..." />
 * </AspectRatio>
 * ```
 */
export const AspectRatio = forwardRef<HTMLDivElement, AspectRatioProps>(
  ({ children, ratio, className = '', style }, ref) => {
    const paddingBottom = `${(1 / ratio) * 100}%`

    return (
      <div
        ref={ref}
        className={`relative w-full ${className}`}
        style={{ paddingBottom, ...style }}
      >
        <div className='absolute inset-0'>{children}</div>
      </div>
    )
  }
)

AspectRatio.displayName = 'AspectRatio'

export default AspectRatio
