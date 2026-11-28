import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { IconBarbell } from '@tabler/icons-react'
import EmptyState from '@/components/feedback/EmptyState/EmptyState'
import type { EmptyStateProps } from '@/components/feedback/EmptyState/EmptyState.types'

// ============================================================================
// Test Helpers
// ============================================================================

const renderEmptyState = (props: Partial<EmptyStateProps> = {}) => {
  const defaultProps: EmptyStateProps = {
    title: 'No items found',
    ...props,
  }

  return render(<EmptyState {...defaultProps} />)
}

// ============================================================================
// Tests
// ============================================================================

describe('EmptyState', () => {
  // --------------------------------------------------------------------------
  // Basic Rendering
  // --------------------------------------------------------------------------
  describe('Basic Rendering', () => {
    it('renders with title only', () => {
      renderEmptyState({ title: 'No workouts yet' })

      expect(screen.getByText('No workouts yet')).toBeInTheDocument()
    })

    it('renders with title and description', () => {
      renderEmptyState({
        title: 'No workouts yet',
        description: 'Start your fitness journey today!',
      })

      expect(screen.getByText('No workouts yet')).toBeInTheDocument()
      expect(
        screen.getByText('Start your fitness journey today!')
      ).toBeInTheDocument()
    })

    it('renders with custom icon', () => {
      renderEmptyState({
        title: 'No exercises',
        icon: IconBarbell,
      })

      expect(screen.getByText('No exercises')).toBeInTheDocument()
    })

    it('renders with action element', () => {
      renderEmptyState({
        title: 'No results',
        action: <button>Create New</button>,
      })

      expect(screen.getByText('No results')).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Create New' })
      ).toBeInTheDocument()
    })

    it('renders default icon when none provided', () => {
      renderEmptyState({ title: 'Empty' })

      // The component should render without errors
      expect(screen.getByText('Empty')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Size Variants
  // --------------------------------------------------------------------------
  describe('Size Variants', () => {
    it('renders small size variant', () => {
      renderEmptyState({ title: 'Small', size: 'sm' })

      expect(screen.getByText('Small')).toBeInTheDocument()
    })

    it('renders medium size variant (default)', () => {
      renderEmptyState({ title: 'Medium' })

      expect(screen.getByText('Medium')).toBeInTheDocument()
    })

    it('renders large size variant', () => {
      renderEmptyState({ title: 'Large', size: 'lg' })

      expect(screen.getByText('Large')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Accessibility
  // --------------------------------------------------------------------------
  describe('Accessibility', () => {
    it('has correct role attribute', () => {
      renderEmptyState({ title: 'Accessible Empty State' })

      expect(screen.getByRole('status')).toBeInTheDocument()
    })

    it('has correct aria-label', () => {
      renderEmptyState({ title: 'No data available' })

      expect(screen.getByLabelText('No data available')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Custom Styling
  // --------------------------------------------------------------------------
  describe('Custom Styling', () => {
    it('accepts custom className', () => {
      const { container } = renderEmptyState({
        title: 'Custom',
        className: 'custom-class',
      })

      expect(container.querySelector('.custom-class')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Dark Mode (via Tailwind CSS classes)
  // --------------------------------------------------------------------------
  describe('Dark Mode', () => {
    it('has appropriate dark mode classes for styling', () => {
      const { container } = renderEmptyState({ title: 'Dark Mode Test' })

      // Verify component renders
      expect(screen.getByText('Dark Mode Test')).toBeInTheDocument()

      // Verify dark mode classes are present on elements
      const title = container.querySelector('h3')
      expect(title?.className).toContain('dark:text-gray-200')
    })

    it('icon wrapper has dark mode color class', () => {
      const { container } = renderEmptyState({ title: 'Icon Test' })

      // Find the icon wrapper div
      const iconWrapper = container.querySelector('[role="status"] > div')
      expect(iconWrapper?.className).toContain('dark:text-gray-400')
    })
  })
})
