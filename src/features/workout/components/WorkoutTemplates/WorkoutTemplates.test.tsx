import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import WorkoutTemplates, {
  type WorkoutTemplatesProps,
} from '@/features/workout/components/WorkoutTemplates/WorkoutTemplates'
import { WORKOUT_TEMPLATES } from '@/features/workout/constants/workoutTemplates'
import { ThemeProvider } from '@/contexts/ThemeContext'

// ============================================================================
// Test Helpers
// ============================================================================

/**
 * Wrapper component for tests that provides all required providers
 */
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider>{children}</ThemeProvider>
)

/**
 * Renders WorkoutTemplates component with default props
 */
const renderWorkoutTemplates = (props: Partial<WorkoutTemplatesProps> = {}) => {
  const defaultProps: WorkoutTemplatesProps = {
    onTemplateSelect: vi.fn(),
    userEquipment: [],
    ...props,
  }

  return render(
    <TestWrapper>
      <WorkoutTemplates {...defaultProps} />
    </TestWrapper>
  )
}

// ============================================================================
// Tests
// ============================================================================

describe('WorkoutTemplates', () => {
  describe('Rendering', () => {
    it('renders the component with title', () => {
      renderWorkoutTemplates()
      expect(screen.getByText('Quick Start Templates')).toBeInTheDocument()
    })

    it('renders all workout templates', () => {
      renderWorkoutTemplates()
      WORKOUT_TEMPLATES.forEach((template) => {
        expect(screen.getByText(template.name)).toBeInTheDocument()
      })
    })

    it('displays template descriptions', () => {
      renderWorkoutTemplates()
      const firstTemplate = WORKOUT_TEMPLATES[0]
      expect(screen.getByText(firstTemplate.description)).toBeInTheDocument()
    })

    it('displays difficulty badges', () => {
      renderWorkoutTemplates()
      const beginnerBadges = screen.getAllByText('Beginner')
      expect(beginnerBadges.length).toBeGreaterThan(0)
    })
  })

  describe('Equipment Availability', () => {
    it('marks bodyweight templates as available when no equipment', () => {
      renderWorkoutTemplates({ userEquipment: [] })
      const bodyweightTemplate = WORKOUT_TEMPLATES.find(
        (t) => t.equipment.length === 1 && t.equipment[0] === 'none'
      )
      if (bodyweightTemplate) {
        expect(screen.getByText(bodyweightTemplate.name)).toBeInTheDocument()
        // Some templates will show "Missing equipment" but not all
        const missingEquipmentTexts = screen.queryAllByText('Missing equipment')
        expect(missingEquipmentTexts.length).toBeGreaterThan(0)
      }
    })

    it('marks templates as unavailable when missing equipment', () => {
      renderWorkoutTemplates({ userEquipment: ['none'] })
      const missingEquipmentTexts = screen.queryAllByText('Missing equipment')
      // Some templates require equipment beyond 'none'
      expect(missingEquipmentTexts.length).toBeGreaterThan(0)
    })

    it('marks templates as available when user has required equipment', () => {
      renderWorkoutTemplates({
        userEquipment: ['none', 'dumbbell', 'barbell', 'pull-up-bar'],
      })
      // With this equipment, most templates should be available
      const missingEquipmentTexts = screen.queryAllByText('Missing equipment')
      expect(missingEquipmentTexts.length).toBeLessThan(
        WORKOUT_TEMPLATES.length
      )
    })
  })

  describe('User Interaction', () => {
    it('calls onTemplateSelect when clicking an available template', async () => {
      const onTemplateSelect = vi.fn()
      renderWorkoutTemplates({ onTemplateSelect, userEquipment: ['none'] })

      const bodyweightTemplate = WORKOUT_TEMPLATES.find(
        (t) => t.equipment.length === 1 && t.equipment[0] === 'none'
      )

      if (bodyweightTemplate) {
        const templateCard = screen
          .getByText(bodyweightTemplate.name)
          .closest('div')
        if (templateCard) {
          await userEvent.click(templateCard)
          expect(onTemplateSelect).toHaveBeenCalledWith(bodyweightTemplate)
        }
      }
    })

    it('does not call onTemplateSelect when clicking unavailable template', async () => {
      const onTemplateSelect = vi.fn()
      renderWorkoutTemplates({ onTemplateSelect, userEquipment: [] })

      const equipmentTemplate = WORKOUT_TEMPLATES.find(
        (t) => t.equipment.length > 1 || t.equipment[0] !== 'none'
      )

      if (equipmentTemplate) {
        const templateCard = screen
          .getByText(equipmentTemplate.name)
          .closest('div')
        if (templateCard) {
          await userEvent.click(templateCard)
          expect(onTemplateSelect).not.toHaveBeenCalled()
        }
      }
    })
  })

  describe('Template Display', () => {
    it('displays duration when available', () => {
      renderWorkoutTemplates()
      const templateWithDuration = WORKOUT_TEMPLATES.find((t) => t.duration)
      if (templateWithDuration) {
        const durationBadges = screen.getAllByText(
          `${templateWithDuration.duration}min`
        )
        expect(durationBadges.length).toBeGreaterThan(0)
      }
    })

    it('displays template icons', () => {
      renderWorkoutTemplates()
      // Check that at least one unique icon is displayed
      const uniqueIcons = [...new Set(WORKOUT_TEMPLATES.map((t) => t.icon))]
      uniqueIcons.forEach((icon) => {
        const iconElements = screen.getAllByText(icon)
        expect(iconElements.length).toBeGreaterThan(0)
      })
    })
  })
})
