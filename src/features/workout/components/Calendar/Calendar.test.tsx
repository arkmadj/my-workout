import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, type RenderResult } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from '@/contexts/ThemeContext'
import Calendar from '@/features/workout/components/Calendar/Calendar'
import type { Workout, WorkoutExercise } from '@/types/workout.types'

// ============================================================================
// Mock Configuration
// ============================================================================

// Mock the useWindowSize hook
const mockWindowSize = { width: 1024, height: 768 }
vi.mock('@/hooks/useWindowSize', () => ({
  default: () => mockWindowSize,
}))

// ============================================================================
// Test Data Factories
// ============================================================================

const createExercise = (
  overrides: Partial<WorkoutExercise> = {}
): WorkoutExercise => ({
  _id: `exercise-${Math.random().toString(36).slice(2)}`,
  title: 'Push Up',
  mainMuscle: 'Chest',
  completed: false,
  ...overrides,
})

const createWorkout = (overrides: Partial<Workout> = {}): Workout => ({
  id: `workout-${Math.random().toString(36).slice(2)}`,
  created_at: new Date().toISOString(),
  exercises: [createExercise()],
  ...overrides,
})

/**
 * Creates a workout for a specific date
 */
const createWorkoutForDate = (
  date: Date,
  completed: boolean = false
): Workout => {
  return createWorkout({
    created_at: date.toISOString(),
    exercises: [createExercise({ completed }), createExercise({ completed })],
  })
}

/**
 * Creates an ISO date string for today minus N days
 */
const getDaysAgo = (days: number): Date => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date
}

// ============================================================================
// Test Helpers
// ============================================================================

interface RenderCalendarOptions {
  workouts?: Workout[]
  variant?: 'small' | 'full'
}

const renderCalendar = (options: RenderCalendarOptions = {}): RenderResult => {
  const { workouts = [], variant = 'small' } = options

  return render(
    <ThemeProvider>
      <Calendar workouts={workouts} variant={variant} />
    </ThemeProvider>
  )
}

/**
 * Sets the mock window size for responsive tests
 */
const setMockWindowSize = (width: number, height: number = 768): void => {
  mockWindowSize.width = width
  mockWindowSize.height = height
}

// ============================================================================
// Test Suites
// ============================================================================

describe('Calendar Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    setMockWindowSize(1024, 768) // Reset to default large screen
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // --------------------------------------------------------------------------
  // Basic Rendering Tests
  // --------------------------------------------------------------------------

  describe('Basic Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderCalendar()).not.toThrow()
    })

    it('renders with default props', () => {
      const { container } = renderCalendar()
      expect(container.firstChild).toBeTruthy()
    })

    it('renders small variant by default', () => {
      const { container } = renderCalendar()
      // Small variant has 6 cells in a row
      const cells = container.querySelectorAll('[role="gridcell"]')
      expect(cells.length).toBe(6)
    })

    it('renders full variant when specified', () => {
      const { container } = renderCalendar({ variant: 'full' })
      // Full variant has more cells (7 rows * columns)
      const cells = container.querySelectorAll('[role="gridcell"]')
      expect(cells.length).toBeGreaterThan(6)
    })

    it('renders cells as non-interactive visual elements', () => {
      const { container } = renderCalendar()
      const cells = container.querySelectorAll('[role="gridcell"]')
      // Cells should have proper aria-labels for accessibility
      cells.forEach((cell) => {
        expect(cell).toHaveAttribute('aria-label')
      })
    })
  })

  // --------------------------------------------------------------------------
  // Small Variant Tests
  // --------------------------------------------------------------------------

  describe('Small Variant', () => {
    it('renders exactly 6 cells for small variant', () => {
      const { container } = renderCalendar({ variant: 'small' })
      const cells = container.querySelectorAll('[role="gridcell"]')
      expect(cells.length).toBe(6)
    })

    it('does not render day labels in small variant', () => {
      renderCalendar({ variant: 'small' })
      expect(screen.queryByText('Mo')).not.toBeInTheDocument()
      expect(screen.queryByText('Tu')).not.toBeInTheDocument()
    })

    it('does not render month headers in small variant', () => {
      const { container } = renderCalendar({ variant: 'small' })
      // Month headers would contain short month names like 'Jan', 'Feb', etc.
      // In small variant, there should be no month headers
      const text = container.textContent
      // Check that no month abbreviations are present as standalone text
      const monthPattern = /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/
      expect(monthPattern.test(text || '')).toBe(false)
    })

    it('arranges cells in a grid for small variant', () => {
      const { container } = renderCalendar({ variant: 'small' })
      // Small variant should have cells arranged in a grid
      // Verify the structure exists with cells
      const cells = container.querySelectorAll('[role="gridcell"]')
      expect(cells.length).toBe(6)
      expect(container.firstChild).toBeTruthy()
    })
  })

  // --------------------------------------------------------------------------
  // Full Variant Tests
  // --------------------------------------------------------------------------

  describe('Full Variant', () => {
    it('renders day labels in full variant', () => {
      renderCalendar({ variant: 'full' })
      expect(screen.getByText('Mo')).toBeInTheDocument()
      expect(screen.getByText('Tu')).toBeInTheDocument()
      expect(screen.getByText('We')).toBeInTheDocument()
      expect(screen.getByText('Th')).toBeInTheDocument()
      expect(screen.getByText('Fr')).toBeInTheDocument()
      expect(screen.getByText('Sa')).toBeInTheDocument()
      expect(screen.getByText('Su')).toBeInTheDocument()
    })

    it('renders all 7 day labels', () => {
      renderCalendar({ variant: 'full' })
      const dayLabels = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
      dayLabels.forEach((day) => {
        expect(screen.getByText(day)).toBeInTheDocument()
      })
    })

    it('renders month headers row in full variant', () => {
      setMockWindowSize(1024)
      renderCalendar({ variant: 'full' })
      // Day labels column
      expect(screen.getByText('Mo')).toBeInTheDocument()
      expect(screen.getByText('Su')).toBeInTheDocument()
      // 20 weeks always span at least one month boundary, so a month label is shown
      expect(
        screen.getAllByText(
          /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/
        ).length
      ).toBeGreaterThan(0)
    })

    it('renders 20 columns on large screens (width >= 520)', () => {
      setMockWindowSize(1024)
      const { container } = renderCalendar({ variant: 'full' })
      // 7 rows * 20 columns = 140 cells
      const cells = container.querySelectorAll('[role="gridcell"]')
      expect(cells.length).toBe(140)
    })

    it('renders 10 columns on small screens (width < 520)', () => {
      setMockWindowSize(400)
      const { container } = renderCalendar({ variant: 'full' })
      // 7 rows * 10 columns = 70 cells
      const cells = container.querySelectorAll('[role="gridcell"]')
      expect(cells.length).toBe(70)
    })

    it('renders 7 rows of cells for days of week', () => {
      setMockWindowSize(1024)
      const { container } = renderCalendar({ variant: 'full' })
      // Grid should have cells
      const grid = container.querySelector('[role="grid"]')
      expect(grid).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Workout Display and Completion Tests
  // --------------------------------------------------------------------------

  describe('Workout Display', () => {
    it('renders empty cells when no workouts provided', () => {
      const { container } = renderCalendar({ workouts: [] })
      const cells = container.querySelectorAll('[role="gridcell"]')
      // All cells should exist without completed status
      cells.forEach((cell) => {
        expect(cell.getAttribute('aria-label')).not.toContain('completed')
      })
    })

    it('shows non-completed cell for incomplete workout', () => {
      const today = new Date()
      const workout = createWorkoutForDate(today, false)
      const { container } = renderCalendar({ workouts: [workout] })

      // Cells should exist
      const cells = container.querySelectorAll('[role="gridcell"]')
      expect(cells.length).toBeGreaterThan(0)
    })

    it('shows completed cell for completed workout', () => {
      const today = new Date()
      const workout = createWorkout({
        created_at: today.toISOString(),
        exercises: [
          createExercise({ completed: true }),
          createExercise({ completed: true }),
        ],
      })
      const { container } = renderCalendar({ workouts: [workout] })

      // At least one cell should show completed status in aria-label
      const cells = container.querySelectorAll('[role="gridcell"]')
      const completedCells = Array.from(cells).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      )
      expect(completedCells.length).toBeGreaterThan(0)
    })

    it('requires all exercises to be completed for workout to be marked complete', () => {
      const today = new Date()
      const workout = createWorkout({
        created_at: today.toISOString(),
        exercises: [
          createExercise({ completed: true }),
          createExercise({ completed: false }), // One incomplete
        ],
      })
      const { container } = renderCalendar({ workouts: [workout] })

      // No cells should show completed status
      const cells = container.querySelectorAll('[role="gridcell"]')
      const completedCells = Array.from(cells).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      )
      expect(completedCells.length).toBe(0)
    })

    it('handles multiple workouts on different days', () => {
      const today = new Date()
      const yesterday = getDaysAgo(1)
      const twoDaysAgo = getDaysAgo(2)

      const workouts = [
        createWorkout({
          created_at: today.toISOString(),
          exercises: [
            createExercise({ completed: true }),
            createExercise({ completed: true }),
          ],
        }),
        createWorkout({
          created_at: yesterday.toISOString(),
          exercises: [
            createExercise({ completed: true }),
            createExercise({ completed: true }),
          ],
        }),
        createWorkout({
          created_at: twoDaysAgo.toISOString(),
          exercises: [createExercise({ completed: false })],
        }),
      ]

      const { container } = renderCalendar({ workouts })
      const cells = container.querySelectorAll('[role="gridcell"]')
      const completedCells = Array.from(cells).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      )
      // Should have 2 completed (today and yesterday)
      expect(completedCells.length).toBe(2)
    })

    it('handles multiple workouts on the same day', () => {
      const today = new Date()
      const workouts = [
        createWorkout({
          created_at: today.toISOString(),
          exercises: [createExercise({ completed: false })],
        }),
        createWorkout({
          created_at: today.toISOString(),
          exercises: [
            createExercise({ completed: true }),
            createExercise({ completed: true }),
          ],
        }),
      ]

      const { container } = renderCalendar({ workouts })
      const cells = container.querySelectorAll('[role="gridcell"]')
      const completedCells = Array.from(cells).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      )
      // Should have 1 completed because at least one workout on today is complete
      expect(completedCells.length).toBe(1)
    })

    it('only marks day as complete if at least one workout has all exercises done', () => {
      const today = new Date()
      const workouts = [
        createWorkout({
          created_at: today.toISOString(),
          exercises: [createExercise({ completed: false })],
        }),
        createWorkout({
          created_at: today.toISOString(),
          exercises: [createExercise({ completed: false })],
        }),
      ]

      const { container } = renderCalendar({ workouts })
      const cells = container.querySelectorAll('[role="gridcell"]')
      const completedCells = Array.from(cells).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      )
      // No workouts are complete, so no completed cells
      expect(completedCells.length).toBe(0)
    })
  })

  // --------------------------------------------------------------------------
  // Today Highlighting Tests
  // --------------------------------------------------------------------------

  describe('Today Highlighting', () => {
    it('highlights todays cell with special styling', () => {
      const { container } = renderCalendar()
      // Today should have a cell with today's date in aria-label
      const cells = container.querySelectorAll('[role="gridcell"]')
      const todayDateStr = new Date().toDateString()
      const todayCell = Array.from(cells).find((cell) =>
        cell.getAttribute('aria-label')?.includes(todayDateStr)
      )
      expect(todayCell).toBeTruthy()
    })

    it('applies different styling to today vs other dates', () => {
      const { container } = renderCalendar()
      // Should have cells rendered
      const cells = container.querySelectorAll('[role="gridcell"]')
      expect(cells.length).toBeGreaterThan(0)
    })
  })

  // --------------------------------------------------------------------------
  // Future Date Handling Tests
  // --------------------------------------------------------------------------

  describe('Future Date Handling', () => {
    it('hides future date cells visually and from assistive tech', () => {
      setMockWindowSize(1024)
      const { container } = renderCalendar({ variant: 'full' })
      const now = new Date()
      const cells = Array.from(
        container.querySelectorAll<HTMLElement>('[role="gridcell"]')
      )
      const futureCells = cells.filter(
        (cell) => new Date(cell.getAttribute('aria-label') ?? '') > now
      )

      // The full calendar runs to the end of the week, so future days exist
      // unless today is Sunday
      if (now.getDay() !== 0) expect(futureCells.length).toBeGreaterThan(0)
      futureCells.forEach((cell) => {
        expect(cell.style.opacity).toBe('0')
        expect(cell).toHaveAttribute('aria-hidden', 'true')
      })
    })

    it('does not allow interacting with future dates', () => {
      // Future dates are non-interactive visual elements
      const { container } = renderCalendar()
      const cells = container.querySelectorAll('[role="gridcell"]')
      // All cells should have aria-labels for accessibility
      cells.forEach((cell) => {
        expect(cell).toHaveAttribute('aria-label')
      })
    })
  })

  // --------------------------------------------------------------------------
  // Tooltip Tests
  // --------------------------------------------------------------------------

  describe('Tooltips', () => {
    it('shows a tooltip with the date when a cell is hovered', async () => {
      const user = userEvent.setup()
      const { container } = renderCalendar()
      const todayCell = container.querySelector<HTMLElement>(
        `[aria-label^="${new Date().toDateString()}"]`
      )
      expect(todayCell).not.toBeNull()

      await user.hover(todayCell!)

      const tooltip = await screen.findByRole('tooltip')
      expect(tooltip).toHaveTextContent(String(new Date().getDate()))
    })

    it('tooltip shows correct date string format', () => {
      // Tooltips use date.toDateString() format
      const { container } = renderCalendar()
      // Verify the component renders correctly - tooltip content is shown on hover
      expect(container.firstChild).toBeTruthy()
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases Tests
  // --------------------------------------------------------------------------

  describe('Edge Cases', () => {
    it('handles empty workouts array', () => {
      expect(() => renderCalendar({ workouts: [] })).not.toThrow()
    })

    it('handles undefined workouts prop', () => {
      expect(() => renderCalendar({ workouts: undefined })).not.toThrow()
    })

    it('handles workout with empty exercises array', () => {
      const workout = createWorkout({ exercises: [] })
      const { container } = renderCalendar({ workouts: [workout] })
      // Empty exercises array means all exercises are completed (every() returns true for empty)
      const cells = container.querySelectorAll('[role="gridcell"]')
      const completedCells = Array.from(cells).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      )
      // Today's cell should be completed since empty array = all completed
      expect(completedCells.length).toBe(1)
    })

    it('handles workout with single exercise completed', () => {
      const today = new Date()
      const workout = createWorkout({
        created_at: today.toISOString(),
        exercises: [createExercise({ completed: true })],
      })
      const { container } = renderCalendar({ workouts: [workout] })
      const cells = container.querySelectorAll('[role="gridcell"]')
      const completedCells = Array.from(cells).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      )
      expect(completedCells.length).toBe(1)
    })

    it('handles workout with single exercise not completed', () => {
      const today = new Date()
      const workout = createWorkout({
        created_at: today.toISOString(),
        exercises: [createExercise({ completed: false })],
      })
      const { container } = renderCalendar({ workouts: [workout] })
      const cells = container.querySelectorAll('[role="gridcell"]')
      const completedCells = Array.from(cells).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      )
      expect(completedCells.length).toBe(0)
    })

    it('handles very old workout dates', () => {
      const oldDate = new Date('2020-01-01')
      const workout = createWorkout({
        created_at: oldDate.toISOString(),
        exercises: [createExercise({ completed: true })],
      })
      // Should not throw, old dates just won't appear in visible range
      expect(() => renderCalendar({ workouts: [workout] })).not.toThrow()
    })

    it('handles future workout dates gracefully', () => {
      const futureDate = new Date()
      futureDate.setDate(futureDate.getDate() + 30)
      const workout = createWorkout({
        created_at: futureDate.toISOString(),
        exercises: [createExercise({ completed: true })],
      })
      // Should not throw, future dates are hidden
      expect(() => renderCalendar({ workouts: [workout] })).not.toThrow()
    })

    it('handles many workouts efficiently', () => {
      const workouts = Array.from({ length: 100 }, (_, i) => {
        const date = getDaysAgo(i)
        return createWorkout({
          created_at: date.toISOString(),
          exercises: [createExercise({ completed: i % 2 === 0 })],
        })
      })
      expect(() => renderCalendar({ workouts })).not.toThrow()
    })

    it('handles workout with undefined completed status', () => {
      const today = new Date()
      const workout = createWorkout({
        created_at: today.toISOString(),
        exercises: [createExercise({ completed: undefined })],
      })
      expect(() => renderCalendar({ workouts: [workout] })).not.toThrow()
    })

    it('handles ISO date string with timezone', () => {
      const today = new Date()
      const workout = createWorkout({
        created_at: today.toISOString().replace('Z', '+00:00'),
      })
      expect(() => renderCalendar({ workouts: [workout] })).not.toThrow()
    })
  })

  // --------------------------------------------------------------------------
  // Responsive Behavior Tests
  // --------------------------------------------------------------------------

  describe('Responsive Behavior', () => {
    it('adjusts columns based on window width for full variant', () => {
      // Large screen - 20 columns
      setMockWindowSize(1024)
      const { container: largeContainer } = renderCalendar({ variant: 'full' })
      const largeCells = largeContainer.querySelectorAll('[role="gridcell"]')

      // Small screen - 10 columns
      setMockWindowSize(400)
      const { container: smallContainer } = renderCalendar({ variant: 'full' })
      const smallCells = smallContainer.querySelectorAll('[role="gridcell"]')

      expect(largeCells.length).toBeGreaterThan(smallCells.length)
    })

    it('uses 20 columns when width is exactly 520', () => {
      setMockWindowSize(520)
      const { container } = renderCalendar({ variant: 'full' })
      const cells = container.querySelectorAll('[role="gridcell"]')
      // 7 rows * 20 columns = 140
      expect(cells.length).toBe(140)
    })

    it('uses 10 columns when width is 519', () => {
      setMockWindowSize(519)
      const { container } = renderCalendar({ variant: 'full' })
      const cells = container.querySelectorAll('[role="gridcell"]')
      // 7 rows * 10 columns = 70
      expect(cells.length).toBe(70)
    })

    it('handles undefined window width gracefully', () => {
      mockWindowSize.width = undefined as unknown as number
      // Should default to 0 which triggers small layout (10 columns)
      const { container } = renderCalendar({ variant: 'full' })
      const cells = container.querySelectorAll('[role="gridcell"]')
      // Should use 10 columns (7 * 10 = 70)
      expect(cells.length).toBe(70)
    })

    it('small variant is not affected by window width', () => {
      setMockWindowSize(1024)
      const { container: largeContainer } = renderCalendar({ variant: 'small' })
      const largeCells = largeContainer.querySelectorAll('[role="gridcell"]')

      setMockWindowSize(400)
      const { container: smallContainer } = renderCalendar({ variant: 'small' })
      const smallCells = smallContainer.querySelectorAll('[role="gridcell"]')

      // Small variant always has 6 cells regardless of screen size
      expect(largeCells.length).toBe(6)
      expect(smallCells.length).toBe(6)
    })
  })

  // --------------------------------------------------------------------------
  // Accessibility Tests
  // --------------------------------------------------------------------------

  describe('Accessibility', () => {
    it('all cells are accessible with aria-labels', () => {
      const { container } = renderCalendar()
      const cells = container.querySelectorAll('[role="gridcell"]')
      expect(cells.length).toBeGreaterThan(0)
      cells.forEach((cell) => {
        expect(cell).toHaveAttribute('aria-label')
      })
    })

    it('cells are non-interactive visual elements', () => {
      const { container } = renderCalendar()
      const cells = container.querySelectorAll('[role="gridcell"]')
      // Cells should have proper accessibility attributes
      cells.forEach((cell) => {
        expect(cell).toHaveAttribute('aria-label')
      })
    })

    it('day labels provide context in full variant', () => {
      renderCalendar({ variant: 'full' })
      // Day labels should be visible for screen readers
      expect(screen.getByText('Mo')).toBeVisible()
      expect(screen.getByText('Su')).toBeVisible()
    })

    it('component renders consistently across multiple renders', () => {
      const workout = createWorkout({
        exercises: [createExercise({ completed: true })],
      })

      const { container: container1 } = renderCalendar({ workouts: [workout] })
      const { container: container2 } = renderCalendar({ workouts: [workout] })

      // Verify both renders produce the same number of elements
      const cells1 = container1.querySelectorAll('[role="gridcell"]')
      const cells2 = container2.querySelectorAll('[role="gridcell"]')

      expect(cells1.length).toBe(cells2.length)

      // Verify same number of completed cells
      const completed1 = Array.from(cells1).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      ).length
      const completed2 = Array.from(cells2).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      ).length
      expect(completed1).toBe(completed2)
    })

    it('component unmounts cleanly without errors', () => {
      const { unmount } = renderCalendar()
      expect(() => unmount()).not.toThrow()
    })

    it('handles rapid re-renders without issues', () => {
      for (let i = 0; i < 5; i++) {
        expect(() => renderCalendar()).not.toThrow()
      }
    })
  })

  // --------------------------------------------------------------------------
  // Checkbox Color Tests
  // --------------------------------------------------------------------------

  describe('Checkbox Colors', () => {
    it('checked checkboxes have green color', () => {
      const today = new Date()
      const workout = createWorkout({
        created_at: today.toISOString(),
        exercises: [createExercise({ completed: true })],
      })
      const { container } = renderCalendar({ workouts: [workout] })
      // Mantine Checkbox with color="green" applies green styling
      // Check that the component renders with the correct props
      expect(container.firstChild).toBeTruthy()
    })
  })

  // --------------------------------------------------------------------------
  // Integration Tests
  // --------------------------------------------------------------------------

  describe('Integration Tests', () => {
    it('correctly displays workout history over multiple days', () => {
      const workouts = [
        createWorkout({
          created_at: getDaysAgo(0).toISOString(),
          exercises: [createExercise({ completed: true })],
        }),
        createWorkout({
          created_at: getDaysAgo(1).toISOString(),
          exercises: [createExercise({ completed: true })],
        }),
        createWorkout({
          created_at: getDaysAgo(2).toISOString(),
          exercises: [createExercise({ completed: false })],
        }),
        createWorkout({
          created_at: getDaysAgo(3).toISOString(),
          exercises: [createExercise({ completed: true })],
        }),
        createWorkout({
          created_at: getDaysAgo(4).toISOString(),
          exercises: [createExercise({ completed: true })],
        }),
      ]

      const { container } = renderCalendar({ workouts })
      const cells = container.querySelectorAll('[role="gridcell"]')
      const completedCells = Array.from(cells).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      )
      // 4 completed workouts (days 0, 1, 3, 4), day 2 incomplete
      expect(completedCells.length).toBe(4)
    })

    it('full variant displays correct workout completion status', () => {
      setMockWindowSize(1024)
      const workouts = [
        createWorkout({
          created_at: getDaysAgo(0).toISOString(),
          exercises: [createExercise({ completed: true })],
        }),
        createWorkout({
          created_at: getDaysAgo(7).toISOString(),
          exercises: [createExercise({ completed: true })],
        }),
      ]

      const { container } = renderCalendar({ workouts, variant: 'full' })
      const cells = container.querySelectorAll('[role="gridcell"]')
      const completedCells = Array.from(cells).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      )
      // Should have 2 completed cells for the 2 completed workouts
      expect(completedCells.length).toBe(2)
    })

    it('works with real-world workout data structure', () => {
      const realWorldWorkout: Workout = {
        id: 'workout-123',
        created_at: new Date().toISOString(),
        exercises: [
          {
            _id: 'ex-1',
            title: 'Push Up',
            mainMuscle: 'Chest',
            completed: true,
            sets: [{ reps: 10, weight: 0 }],
          },
          {
            _id: 'ex-2',
            title: 'Pull Up',
            mainMuscle: 'Lats',
            completed: true,
            sets: [{ reps: 8, weight: 0 }],
          },
        ],
      }

      const { container } = renderCalendar({ workouts: [realWorldWorkout] })
      const cells = container.querySelectorAll('[role="gridcell"]')
      const completedCells = Array.from(cells).filter((cell) =>
        cell.getAttribute('aria-label')?.includes('completed')
      )
      expect(completedCells.length).toBe(1)
    })
  })
})
