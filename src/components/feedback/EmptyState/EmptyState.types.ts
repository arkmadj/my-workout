import type { ReactNode } from 'react'
import type { TablerIconsProps } from '@tabler/icons-react'

// ============================================================================
// Component Props Types
// ============================================================================

/**
 * Props for the EmptyState component
 */
export interface EmptyStateProps {
  /** Main title text displayed prominently */
  title: string
  /** Optional description text providing more context */
  description?: string
  /** Optional icon component from @tabler/icons-react */
  icon?: React.ComponentType<TablerIconsProps>
  /** Optional custom action button or element */
  action?: ReactNode
  /** Optional size variant for the component */
  size?: 'sm' | 'md' | 'lg'
  /** Optional additional CSS class names */
  className?: string
}

// ============================================================================
// Internal Types
// ============================================================================

/**
 * Size configuration for EmptyState component
 */
export interface EmptyStateSizeConfig {
  /** Icon size in pixels */
  iconSize: number
  /** Title font size class */
  titleSize: string
  /** Description font size class */
  descriptionSize: string
  /** Container padding class */
  padding: string
  /** Minimum height class */
  minHeight: string
}

/**
 * Map of size variants to their configurations
 */
export type EmptyStateSizeMap = Record<'sm' | 'md' | 'lg', EmptyStateSizeConfig>
