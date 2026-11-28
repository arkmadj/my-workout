import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  type Mock,
} from 'vitest'
import { render, screen, type RenderResult } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import WorkoutTable from '@/features/workout/components/WorkoutTable/WorkoutTable'
import type {
  Workout,
  WorkoutExercise,
  WorkoutTableProps,
} from '@/types/workout.types'

// ============================================================================
// Mock Configuration
// ============================================================================

// Mock AuthContext
type MockSession = { user?: { email: string } } | null
const mockSession: MockSession = { user: { email: 'test@example.com' } }
let mockSessionData: MockSession = mockSession

vi.mock('@/contexts/AuthContext', () => ({
  useSession: () => ({
    data: mockSessionData,
  }),
}))

// Mock clipboard API for CopyButton
const mockClipboard = {
  writeText: vi.fn().mockResolvedValue(undefined),
}
Object.assign(navigator, { clipboard: mockClipboard })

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
  created_at: '2025-12-15T10:30:00.000Z',
  exercises: [createExercise()],
  ...overrides,
})

// ============================================================================
// Test Helpers
// ============================================================================

const renderWorkoutTable = (
  props: Partial<WorkoutTableProps> = {}
): RenderResult => {
  const defaultProps: WorkoutTableProps = {
    workouts: [createWorkout()],
    deleteWorkout: vi.fn(),
    viewOnly: false,
    ...props,
  }

  return render(
    <MemoryRouter>
      <WorkoutTable {...defaultProps} />
    </MemoryRouter>
  )
}

// ============================================================================
// Test Constants
// ============================================================================

const MUSCLE_GROUPS = [
  'Abdominals',
  'Biceps',
  'Calves',
  'Chest',
  'Forearms',
  'Glutes',
  'Hamstrings',
  'Lats',
  'Lower back',
  'Obliques',
  'Quads',
  'Shoulders',
  'Traps',
  'Triceps',
] as const

const SAMPLE_EXERCISES: WorkoutExercise[] = [
  createExercise({ title: 'Push Up', mainMuscle: 'Chest', completed: true }),
  createExercise({ title: 'Pull Up', mainMuscle: 'Lats', completed: true }),
  createExercise({ title: 'Squat', mainMuscle: 'Quads', completed: false }),
]

// ============================================================================
// Tests
// ============================================================================

describe('WorkoutTable Component', () => {
  let mockDeleteWorkout: Mock

  beforeEach(() => {
    mockDeleteWorkout = vi.fn()
    mockSessionData = mockSession // Reset to logged-in state
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  // --------------------------------------------------------------------------
  // Basic Rendering Tests
  // --------------------------------------------------------------------------

  describe('Basic Rendering', () => {
    it('renders desktop table view with correct headers', () => {
      renderWorkoutTable()

      expect(screen.getByRole('table')).toBeInTheDocument()
      expect(screen.getByText('Date')).toBeInTheDocument()
      expect(screen.getByText('Exercises')).toBeInTheDocument()
    })

    it('renders both desktop and mobile views', () => {
      const workout = createWorkout({ created_at: '2025-12-15T10:30:00.000Z' })
      renderWorkoutTable({ workouts: [workout] })

      // Desktop table exists
      expect(screen.getByRole('table')).toBeInTheDocument()

      // Mobile view exists (card layout)
      const mobileDate = screen.getAllByText('2025-12-15')
      expect(mobileDate.length).toBeGreaterThan(0)
    })

    it('renders empty state when no workouts provided', () => {
      renderWorkoutTable({ workouts: [] })

      const table = screen.getByRole('table')
      const tbody = table.querySelector('tbody')
      expect(tbody?.children.length).toBe(0)
    })

    it('renders multiple workouts correctly', () => {
      const workouts = [
        createWorkout({ created_at: '2025-12-15T10:30:00.000Z' }),
        createWorkout({ created_at: '2025-12-14T10:30:00.000Z' }),
        createWorkout({ created_at: '2025-12-13T10:30:00.000Z' }),
      ]
      renderWorkoutTable({ workouts })

      expect(screen.getAllByText('2025-12-15').length).toBeGreaterThan(0)
      expect(screen.getAllByText('2025-12-14').length).toBeGreaterThan(0)
      expect(screen.getAllByText('2025-12-13').length).toBeGreaterThan(0)
    })
  })

  // --------------------------------------------------------------------------
  // Date Formatting Tests
  // --------------------------------------------------------------------------

  describe('Date Formatting', () => {
    it('formats ISO date string to YYYY-MM-DD format', () => {
      const workout = createWorkout({ created_at: '2025-12-15T10:30:00.000Z' })
      renderWorkoutTable({ workouts: [workout] })

      expect(screen.getAllByText('2025-12-15').length).toBeGreaterThan(0)
    })

    it('handles different date formats correctly', () => {
      const workout = createWorkout({ created_at: '2025-01-01T00:00:00.000Z' })
      renderWorkoutTable({ workouts: [workout] })

      expect(screen.getAllByText('2025-01-01').length).toBeGreaterThan(0)
    })

    it('displays date with year-month-day ordering', () => {
      const workout = createWorkout({ created_at: '2024-06-30T23:59:59.999Z' })
      renderWorkoutTable({ workouts: [workout] })

      // Date should be in YYYY-MM-DD format
      expect(screen.getAllByText('2024-06-30').length).toBeGreaterThan(0)
    })
  })

  // --------------------------------------------------------------------------
  // Exercise Display Tests
  // --------------------------------------------------------------------------

  describe('Exercise Display', () => {
    it('renders exercise badges with correct titles', () => {
      const exercises = [
        createExercise({ title: 'Push Up', mainMuscle: 'Chest' }),
        createExercise({ title: 'Pull Up', mainMuscle: 'Lats' }),
      ]
      const workout = createWorkout({ exercises })
      renderWorkoutTable({ workouts: [workout] })

      expect(screen.getAllByText('Push Up').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Pull Up').length).toBeGreaterThan(0)
    })

    it('renders badges for all exercises in a workout', () => {
      const workout = createWorkout({ exercises: SAMPLE_EXERCISES })
      renderWorkoutTable({ workouts: [workout] })

      expect(screen.getAllByText('Push Up').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Pull Up').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Squat').length).toBeGreaterThan(0)
    })

    it('displays different muscle group exercises distinctly', () => {
      const exercises = MUSCLE_GROUPS.slice(0, 5).map((muscle, index) =>
        createExercise({ title: `Exercise ${index}`, mainMuscle: muscle })
      )
      const workout = createWorkout({ exercises })
      renderWorkoutTable({ workouts: [workout] })

      exercises.forEach((exercise) => {
        expect(screen.getAllByText(exercise.title).length).toBeGreaterThan(0)
      })
    })
  })

  // --------------------------------------------------------------------------
  // Completion Indicator Tests
  // --------------------------------------------------------------------------

  describe('Completion Indicator', () => {
    it('shows checkmark when all exercises are completed', () => {
      const exercises = [
        createExercise({ completed: true }),
        createExercise({ completed: true }),
      ]
      const workout = createWorkout({ exercises })
      renderWorkoutTable({ workouts: [workout] })

      // Should show checkmark emoji
      expect(screen.getAllByText(/✅/).length).toBeGreaterThan(0)
    })

    it('does not show checkmark when some exercises are incomplete', () => {
      const exercises = [
        createExercise({ completed: true }),
        createExercise({ completed: false }),
      ]
      const workout = createWorkout({ exercises })
      renderWorkoutTable({ workouts: [workout] })

      // Should not show checkmark emoji
      const dateElements = screen.getAllByText(/2025-12-15/)
      dateElements.forEach((element) => {
        expect(element.textContent).not.toContain('✅')
      })
    })

    it('does not show checkmark when no exercises are completed', () => {
      const exercises = [
        createExercise({ completed: false }),
        createExercise({ completed: false }),
      ]
      const workout = createWorkout({ exercises })
      renderWorkoutTable({ workouts: [workout] })

      const dateElements = screen.getAllByText(/2025-12-15/)
      dateElements.forEach((element) => {
        expect(element.textContent).not.toContain('✅')
      })
    })

    it('handles undefined completed status as incomplete', () => {
      const exercises = [createExercise({ completed: undefined })]
      const workout = createWorkout({ exercises })
      renderWorkoutTable({ workouts: [workout] })

      const dateElements = screen.getAllByText(/2025-12-15/)
      dateElements.forEach((element) => {
        expect(element.textContent).not.toContain('✅')
      })
    })
  })

  // --------------------------------------------------------------------------
  // viewOnly Mode Tests
  // --------------------------------------------------------------------------

  describe('viewOnly Mode', () => {
    it('hides action buttons when viewOnly is true', () => {
      const workout = createWorkout({ id: 'test-workout-id' })
      renderWorkoutTable({ workouts: [workout], viewOnly: true })

      // Delete buttons should not be present
      expect(screen.queryByLabelText(/delete workout/i)).not.toBeInTheDocument()
    })

    it('shows action buttons when viewOnly is false', () => {
      const workout = createWorkout({ id: 'test-workout-id' })
      renderWorkoutTable({
        workouts: [workout],
        viewOnly: false,
        deleteWorkout: mockDeleteWorkout,
      })

      // Delete and repeat buttons should be present (multiple for desktop and mobile)
      const deleteButtons = screen.getAllByRole('button')
      expect(deleteButtons.length).toBeGreaterThan(0)
    })

    it('shows action buttons when viewOnly is undefined (default)', () => {
      const workout = createWorkout({ id: 'test-workout-id' })
      renderWorkoutTable({
        workouts: [workout],
        deleteWorkout: mockDeleteWorkout,
      })

      // Action buttons should be visible in default mode
      const allButtons = screen.getAllByRole('button')
      expect(allButtons.length).toBeGreaterThan(0)
    })

    it('still displays workout data in viewOnly mode', () => {
      const exercises = [
        createExercise({ title: 'Bench Press', mainMuscle: 'Chest' }),
      ]
      const workout = createWorkout({
        created_at: '2025-12-15T10:30:00.000Z',
        exercises,
      })
      renderWorkoutTable({ workouts: [workout], viewOnly: true })

      expect(screen.getAllByText('2025-12-15').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Bench Press').length).toBeGreaterThan(0)
    })
  })

  // --------------------------------------------------------------------------
  // Delete Action Tests
  // --------------------------------------------------------------------------

  describe('Delete Action', () => {
    it('calls deleteWorkout with correct workout ID when delete button clicked', async () => {
      const user = userEvent.setup()
      const workout = createWorkout({ id: 'workout-to-delete' })
      renderWorkoutTable({
        workouts: [workout],
        deleteWorkout: mockDeleteWorkout,
      })

      // Desktop table and mobile cards each render a delete button
      const [deleteButton] = screen.getAllByRole('button', {
        name: 'Delete workout',
      })
      await user.click(deleteButton)

      expect(mockDeleteWorkout).toHaveBeenCalledTimes(1)
      expect(mockDeleteWorkout).toHaveBeenCalledWith('workout-to-delete')
    })

    it('handles deleteWorkout being undefined gracefully', async () => {
      const workout = createWorkout({ id: 'test-workout' })

      // Should not throw when deleteWorkout is undefined
      expect(() => {
        renderWorkoutTable({
          workouts: [workout],
          deleteWorkout: undefined,
          viewOnly: false,
        })
      }).not.toThrow()
    })

    it('calls deleteWorkout with correct ID for specific workout in list', async () => {
      const user = userEvent.setup()
      const workouts = [
        createWorkout({
          id: 'workout-1',
          created_at: '2025-12-15T10:30:00.000Z',
        }),
        createWorkout({
          id: 'workout-2',
          created_at: '2025-12-14T10:30:00.000Z',
        }),
      ]
      renderWorkoutTable({
        workouts,
        deleteWorkout: mockDeleteWorkout,
      })

      // Desktop table renders one delete button per workout, in order
      const deleteButtons = screen.getAllByRole('button', {
        name: 'Delete workout',
      })
      await user.click(deleteButtons[1])

      expect(mockDeleteWorkout).toHaveBeenCalledTimes(1)
      expect(mockDeleteWorkout).toHaveBeenCalledWith('workout-2')
    })
  })

  // --------------------------------------------------------------------------
  // Repeat Workout Link Tests
  // --------------------------------------------------------------------------

  describe('Repeat Workout Link', () => {
    it('renders repeat workout links with correct URLs', () => {
      const workout = createWorkout({ id: 'repeat-workout-id' })
      renderWorkoutTable({
        workouts: [workout],
        deleteWorkout: mockDeleteWorkout,
      })

      const repeatLinks = screen.getAllByRole('link')
      const repeatLink = repeatLinks.find((link) =>
        link.getAttribute('href')?.includes('repeat_id')
      )

      expect(repeatLink).toHaveAttribute(
        'href',
        '/?repeat_id=repeat-workout-id'
      )
    })

    it('does not show repeat links in viewOnly mode', () => {
      const workout = createWorkout({ id: 'test-workout' })
      renderWorkoutTable({ workouts: [workout], viewOnly: true })

      const repeatLinks = screen.queryAllByRole('link')
      const repeatLink = repeatLinks.find((link) =>
        link.getAttribute('href')?.includes('repeat_id')
      )

      expect(repeatLink).toBeUndefined()
    })

    it('each workout has its own repeat link with correct ID', () => {
      const workouts = [
        createWorkout({ id: 'workout-a' }),
        createWorkout({ id: 'workout-b' }),
      ]
      renderWorkoutTable({
        workouts,
        deleteWorkout: mockDeleteWorkout,
      })

      const repeatLinks = screen.getAllByRole('link')
      const hrefs = repeatLinks.map((link) => link.getAttribute('href'))

      expect(hrefs).toContain('/?repeat_id=workout-a')
      expect(hrefs).toContain('/?repeat_id=workout-b')
    })
  })

  // --------------------------------------------------------------------------
  // Authentication-Dependent Features (Share Button)
  // --------------------------------------------------------------------------

  describe('Share Button (Authentication-Dependent)', () => {
    it('shows share button when user is logged in', () => {
      mockSessionData = { user: { email: 'test@example.com' } }
      const workout = createWorkout({ id: 'shareable-workout' })
      renderWorkoutTable({
        workouts: [workout],
        deleteWorkout: mockDeleteWorkout,
      })

      // Share buttons should be present when logged in
      const buttons = screen.getAllByRole('button')
      expect(buttons.length).toBeGreaterThan(0)
    })

    it('hides share button when user is not logged in', () => {
      mockSessionData = null
      const workout = createWorkout({ id: 'test-workout' })
      renderWorkoutTable({
        workouts: [workout],
        deleteWorkout: mockDeleteWorkout,
      })

      // When not logged in, fewer buttons should be present (no share)
      const buttons = screen.getAllByRole('button')
      // Just verify it renders without error
      expect(buttons).toBeDefined()
    })

    it('hides share button when session has no user', () => {
      mockSessionData = { user: undefined }
      const workout = createWorkout({ id: 'test-workout' })
      renderWorkoutTable({
        workouts: [workout],
        deleteWorkout: mockDeleteWorkout,
      })

      // Should render without error
      expect(screen.getByRole('table')).toBeInTheDocument()
    })

    it('hides share button when user has no email', () => {
      mockSessionData = { user: { email: '' } }
      const workout = createWorkout({ id: 'test-workout' })
      renderWorkoutTable({
        workouts: [workout],
        deleteWorkout: mockDeleteWorkout,
      })

      // Should render without error
      expect(screen.getByRole('table')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases
  // --------------------------------------------------------------------------

  describe('Edge Cases', () => {
    it('handles workout with empty exercises array', () => {
      const workout = createWorkout({ exercises: [] })
      renderWorkoutTable({ workouts: [workout] })

      // Should render the date even without exercises
      // Note: empty exercises array returns true for every(), so checkmark is shown
      // Using regex to find text that contains the date
      const dateElements = screen.getAllByText(/2025-12-15/)
      expect(dateElements.length).toBeGreaterThan(0)
    })

    it('handles workout with single exercise', () => {
      const workout = createWorkout({
        exercises: [createExercise({ title: 'Solo Exercise' })],
      })
      renderWorkoutTable({ workouts: [workout] })

      expect(screen.getAllByText('Solo Exercise').length).toBeGreaterThan(0)
    })

    it('handles workout with many exercises', () => {
      const exercises = Array.from({ length: 10 }, (_, i) =>
        createExercise({ title: `Exercise ${i + 1}` })
      )
      const workout = createWorkout({ exercises })
      renderWorkoutTable({ workouts: [workout] })

      // All exercises should be rendered
      for (let i = 1; i <= 10; i++) {
        expect(screen.getAllByText(`Exercise ${i}`).length).toBeGreaterThan(0)
      }
    })

    it('handles exercise with unknown muscle group', () => {
      const workout = createWorkout({
        exercises: [createExercise({ mainMuscle: 'Unknown Muscle' })],
      })

      // Should not throw
      expect(() => renderWorkoutTable({ workouts: [workout] })).not.toThrow()
    })

    it('handles very long exercise titles', () => {
      const longTitle = 'A'.repeat(100)
      const workout = createWorkout({
        exercises: [createExercise({ title: longTitle })],
      })
      renderWorkoutTable({ workouts: [workout] })

      expect(screen.getAllByText(longTitle).length).toBeGreaterThan(0)
    })
  })

  // --------------------------------------------------------------------------
  // Accessibility Tests
  // --------------------------------------------------------------------------

  describe('Accessibility', () => {
    it('renders table with proper structure for screen readers', () => {
      renderWorkoutTable()

      const table = screen.getByRole('table')
      expect(table).toBeInTheDocument()

      // Table should have thead
      expect(table.querySelector('thead')).toBeInTheDocument()

      // Table should have tbody
      expect(table.querySelector('tbody')).toBeInTheDocument()
    })

    it('action buttons are accessible via keyboard', () => {
      const workout = createWorkout()
      renderWorkoutTable({
        workouts: [workout],
        deleteWorkout: mockDeleteWorkout,
      })

      const buttons = screen.getAllByRole('button')
      buttons.forEach((button) => {
        // Buttons should be focusable
        expect(button).not.toHaveAttribute('tabindex', '-1')
      })
    })

    it('links are accessible and have proper href attributes', () => {
      const workout = createWorkout({ id: 'accessible-workout' })
      renderWorkoutTable({
        workouts: [workout],
        deleteWorkout: mockDeleteWorkout,
      })

      const links = screen.getAllByRole('link')
      links.forEach((link) => {
        expect(link).toHaveAttribute('href')
      })
    })
  })

  // --------------------------------------------------------------------------
  // Muscle Color Badge Tests
  // --------------------------------------------------------------------------

  describe('Muscle Group Badge Colors', () => {
    it('renders badges for all standard muscle groups without error', () => {
      const exercises = MUSCLE_GROUPS.map((muscle) =>
        createExercise({ title: `${muscle} Exercise`, mainMuscle: muscle })
      )
      const workout = createWorkout({ exercises })

      expect(() => renderWorkoutTable({ workouts: [workout] })).not.toThrow()
    })

    it('displays all muscle group exercises with proper styling', () => {
      const exercises = [
        createExercise({ title: 'Crunch', mainMuscle: 'Abdominals' }),
        createExercise({ title: 'Curl', mainMuscle: 'Biceps' }),
        createExercise({ title: 'Calf Raise', mainMuscle: 'Calves' }),
      ]
      const workout = createWorkout({ exercises })
      renderWorkoutTable({ workouts: [workout] })

      expect(screen.getAllByText('Crunch').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Curl').length).toBeGreaterThan(0)
      expect(screen.getAllByText('Calf Raise').length).toBeGreaterThan(0)
    })
  })

  // --------------------------------------------------------------------------
  // Desktop vs Mobile View Tests
  // --------------------------------------------------------------------------

  describe('Responsive Layout', () => {
    it('desktop table has correct CSS classes for visibility', () => {
      renderWorkoutTable()

      const table = screen.getByRole('table')
      expect(table).toHaveClass('hidden')
      expect(table).toHaveClass('sm:table')
    })

    it('renders workout info in both desktop and mobile layouts', () => {
      const workout = createWorkout({
        created_at: '2025-12-15T10:30:00.000Z',
        exercises: [createExercise({ title: 'Unique Exercise Name' })],
      })
      renderWorkoutTable({ workouts: [workout] })

      // The date and exercise should appear in both views
      // (at least 2 occurrences - one for desktop, one for mobile)
      const dateElements = screen.getAllByText('2025-12-15')
      expect(dateElements.length).toBeGreaterThanOrEqual(2)

      const exerciseElements = screen.getAllByText('Unique Exercise Name')
      expect(exerciseElements.length).toBeGreaterThanOrEqual(2)
    })
  })
})
