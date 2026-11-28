import type { ReactNode, ReactElement } from 'react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { IconX } from '@tabler/icons-react'

// ============================================================================
// Types
// ============================================================================

export interface ModalProps {
  /** Whether the modal is open */
  opened: boolean
  /** Callback when modal should close */
  onClose: () => void
  /** Modal title */
  title?: ReactNode
  /** Modal content */
  children: ReactNode
  /** Modal size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
  /** Border radius */
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Center the modal */
  centered?: boolean
  /** Show close button */
  withCloseButton?: boolean
  /** Padding */
  padding?: number | string
  /** Custom styles */
  styles?: {
    body?: React.CSSProperties
    header?: React.CSSProperties
    close?: React.CSSProperties
  }
  /** Overlay props */
  overlayProps?: {
    blur?: number
    opacity?: number
  }
}

// ============================================================================
// Component
// ============================================================================

/**
 * Modal - Custom modal component with TailwindCSS styling
 */
export const Modal = ({
  opened,
  onClose,
  title,
  children,
  size = 'md',
  radius = 'lg',
  centered = false,
  withCloseButton = true,
  padding,
  styles = {},
  overlayProps = {},
}: ModalProps): ReactElement | null => {
  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && opened) {
        onClose()
      }
    }

    if (opened) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [opened, onClose])

  if (!opened) return null

  // Size classes
  const sizeClasses = {
    xs: 'max-w-xs',
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    full: 'max-w-full mx-4',
  }

  // Radius classes
  const radiusClasses = {
    xs: 'rounded-sm',
    sm: 'rounded',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
  }

  const overlayBlur = overlayProps.blur ? `blur(${overlayProps.blur}px)` : ''
  const overlayOpacity = overlayProps.opacity ?? 0.75

  const paddingStyle = padding !== undefined ? { padding } : {}

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex ${centered ? 'items-center' : 'items-start pt-20'} justify-center`}
      onClick={onClose}
    >
      {/* Overlay */}
      <div
        className='absolute inset-0 bg-black transition-opacity'
        style={{
          opacity: overlayOpacity,
          backdropFilter: overlayBlur,
        }}
      />

      {/* Modal */}
      <div
        className={`relative w-full ${sizeClasses[size]} ${radiusClasses[radius]} bg-white dark:bg-gray-800 shadow-xl z-10 max-h-[90vh] overflow-hidden flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        {(title || withCloseButton) && (
          <div
            className='flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700'
            style={styles.header}
          >
            {title && (
              <h2 className='text-lg font-semibold text-gray-900 dark:text-gray-100'>
                {title}
              </h2>
            )}
            {withCloseButton && (
              <button
                onClick={onClose}
                className='ml-auto p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors'
                style={styles.close}
                aria-label='Close modal'
              >
                <IconX size={20} className='text-gray-500 dark:text-gray-400' />
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div
          className='flex-1 overflow-y-auto p-4'
          style={{ ...paddingStyle, ...styles.body }}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body
  )
}
