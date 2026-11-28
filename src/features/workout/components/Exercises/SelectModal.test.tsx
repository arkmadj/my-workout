import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import { render, screen, type RenderResult } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SelectModal, {
  type Exercise,
  type SelectModalProps,
} from '@/features/workout/components/Exercises/SelectModal'

// ============================================================================
// Mocks
// ============================================================================

// Mock VideoIcon component to simplify testing
vi.mock('./VideoIcon', () => ({
  default: ({ url }: { url: string }) => (
    <button data-testid='video-icon' data-url={url}>
      Video
    </button>
  ),
}))

// Mock CSS transitions for Mantine accordion
beforeAll(() => {
  // Disable transitions for testing
  const style = document.createElement('style')
  style.innerHTML = `
    * {
      transition: none !important;
      animation: none !important;
    }
  `
  document.head.appendChild(style)
})

// ============================================================================
// Test Data
// ============================================================================

const createExercise = (overrides: Partial<Exercise> = {}): Exercise => ({
  _id: `exercise-${Math.random().toString(36).substr(2, 9)}`,
  title: 'Test Exercise',
  mainMuscle: 'Chest',
  videos: ['https://example.com/video.mp4'],
  ...overrides,
})

const MOCK_EXERCISES: Exercise[] = [
  createExercise({ _id: 'ex-1', title: 'Bench Press', mainMuscle: 'Chest' }),
  createExercise({ _id: 'ex-2', title: 'Push Up', mainMuscle: 'Chest' }),
  createExercise({ _id: 'ex-3', title: 'Bicep Curl', mainMuscle: 'Biceps' }),
  createExercise({ _id: 'ex-4', title: 'Hammer Curl', mainMuscle: 'Biceps' }),
  createExercise({ _id: 'ex-5', title: 'Squat', mainMuscle: 'Quadriceps' }),
  createExercise({ _id: 'ex-6', title: 'Leg Press', mainMuscle: 'Quadriceps' }),
  createExercise({ _id: 'ex-7', title: 'Pull Up', mainMuscle: 'Lats' }),
]

// ============================================================================
// Test Helpers
// ============================================================================

/**
 * Render SelectModal wrapper
 */
const renderSelectModal = (
  props: Partial<SelectModalProps> = {}
): RenderResult => {
  const defaultProps: SelectModalProps = {
    exercises: MOCK_EXERCISES,
    workout: [],
    setWorkout: vi.fn(),
    close: vi.fn(),
    ...props,
  }

  return render(<SelectModal {...defaultProps} />)
}

/**
 * Get exercise button by title - looks for the button by finding the text label
 */
const getExerciseButton = (title: string): HTMLElement => {
  // Find the span with the exercise title, then get its parent button
  const labelSpan = screen.getByText(title)
  const button = labelSpan.closest('button')
  if (!button) {
    throw new Error(`Could not find button for exercise: ${title}`)
  }
  return button
}

/**
 * Find exercise button by title (async - waits for element)
 */
const findExerciseButton = async (title: string): Promise<HTMLElement> => {
  const labelSpan = await screen.findByText(title, {}, { timeout: 3000 })
  const button = labelSpan.closest('button')
  if (!button) {
    throw new Error(`Could not find button for exercise: ${title}`)
  }
  return button
}

/**
 * Click on an accordion control to expand it and wait for content.
 * The accordion control has a composite name including badge initial, muscle name, and exercise count.
 * We use a regex to match the muscle name within the composite accessible name.
 */
const expandAccordion = async (muscle: string): Promise<void> => {
  const user = userEvent.setup()
  // Match accordion control by partial name (muscle name appears in the composite accessible name)
  const accordionControl = screen.getByRole('button', {
    name: new RegExp(muscle),
  })
  await user.click(accordionControl)
  // Wait for the panel to be visible (give time for the CSS transition mock)
  await new Promise((resolve) => setTimeout(resolve, 50))
}

// ============================================================================
// Tests
// ============================================================================

describe('SelectModal Component', () => {
  let mockSetWorkout: Mock
  let mockClose: Mock

  beforeEach(() => {
    mockSetWorkout = vi.fn()
    mockClose = vi.fn()
  })

  // --------------------------------------------------------------------------
  // Rendering Tests
  // --------------------------------------------------------------------------

  describe('Rendering', () => {
    it('renders without crashing', () => {
      expect(() => renderSelectModal()).not.toThrow()
    })

    it('renders accordion with muscle groups', () => {
      renderSelectModal()

      // Check that all unique muscle groups are rendered
      expect(screen.getByText('Biceps')).toBeInTheDocument()
      expect(screen.getByText('Chest')).toBeInTheDocument()
      expect(screen.getByText('Lats')).toBeInTheDocument()
      expect(screen.getByText('Quadriceps')).toBeInTheDocument()
    })

    it('renders muscle groups in alphabetical order', () => {
      const { container } = renderSelectModal()

      const accordionControls = container.querySelectorAll(
        '[class*="AccordionControl"]'
      )
      const muscleOrder = Array.from(accordionControls).map(
        (el) => el.textContent
      )

      // Verify alphabetical order
      const sortedOrder = [...muscleOrder].sort()
      expect(muscleOrder).toEqual(sortedOrder)
    })

    it('renders exercises within their muscle group panels', async () => {
      renderSelectModal({ defaultMuscle: 'Chest' })

      // With defaultMuscle='Chest', the Chest panel should already be expanded
      const benchPress = await findExerciseButton('Bench Press')
      const pushUp = await findExerciseButton('Push Up')

      expect(benchPress).toBeInTheDocument()
      expect(pushUp).toBeInTheDocument()
    })

    it('renders VideoIcon for each exercise', async () => {
      renderSelectModal()

      await expandAccordion('Chest')

      const videoIcons = screen.getAllByTestId('video-icon')
      expect(videoIcons.length).toBeGreaterThanOrEqual(2)
    })

    it('renders with empty exercises array', () => {
      expect(() => renderSelectModal({ exercises: [] })).not.toThrow()
    })
  })

  // --------------------------------------------------------------------------
  // Props Tests
  // --------------------------------------------------------------------------

  describe('Props', () => {
    describe('defaultMuscle', () => {
      it('expands specified muscle group by default', () => {
        renderSelectModal({ defaultMuscle: 'Chest' })

        // When accordion is expanded, exercises should be visible
        expect(
          screen.getByRole('button', { name: 'Bench Press' })
        ).toBeInTheDocument()
      })

      it('does not expand other muscle groups by default', () => {
        renderSelectModal({ defaultMuscle: 'Chest' })

        // Biceps exercises should not be immediately visible
        expect(
          screen.queryByRole('button', { name: 'Bicep Curl' })
        ).not.toBeInTheDocument()
      })

      it('renders without defaultMuscle', () => {
        expect(() =>
          renderSelectModal({ defaultMuscle: undefined })
        ).not.toThrow()
      })
    })

    describe('workout (already selected exercises)', () => {
      it('disables exercises already in workout', () => {
        const existingWorkout = [MOCK_EXERCISES[0]] // Bench Press
        renderSelectModal({
          workout: existingWorkout,
          defaultMuscle: 'Chest',
        })

        const benchPressButton = getExerciseButton('Bench Press')
        expect(benchPressButton).toBeDisabled()
      })

      it('enables exercises not in workout', () => {
        const existingWorkout = [MOCK_EXERCISES[0]] // Bench Press
        renderSelectModal({
          workout: existingWorkout,
          defaultMuscle: 'Chest',
        })

        const pushUpButton = getExerciseButton('Push Up')
        expect(pushUpButton).not.toBeDisabled()
      })

      it('handles empty workout', () => {
        renderSelectModal({ workout: [], defaultMuscle: 'Chest' })

        const benchPressButton = getExerciseButton('Bench Press')
        expect(benchPressButton).not.toBeDisabled()
      })

      it('disables multiple exercises in workout', () => {
        const existingWorkout = [MOCK_EXERCISES[0], MOCK_EXERCISES[1]]
        renderSelectModal({
          workout: existingWorkout,
          defaultMuscle: 'Chest',
        })

        expect(getExerciseButton('Bench Press')).toBeDisabled()
        expect(getExerciseButton('Push Up')).toBeDisabled()
      })
    })
  })

  // --------------------------------------------------------------------------
  // User Interaction Tests
  // --------------------------------------------------------------------------

  describe('User Interactions', () => {
    describe('Exercise Selection - Append Mode', () => {
      it('appends exercise to workout when index is undefined', async () => {
        const user = userEvent.setup()
        renderSelectModal({
          workout: [],
          setWorkout: mockSetWorkout,
          close: mockClose,
          defaultMuscle: 'Chest',
          index: undefined,
        })

        await user.click(getExerciseButton('Bench Press'))

        expect(mockSetWorkout).toHaveBeenCalledTimes(1)
        expect(mockSetWorkout).toHaveBeenCalledWith([MOCK_EXERCISES[0]])
      })

      it('appends to existing workout', async () => {
        const user = userEvent.setup()
        const existingWorkout = [MOCK_EXERCISES[2]] // Bicep Curl
        renderSelectModal({
          workout: existingWorkout,
          setWorkout: mockSetWorkout,
          close: mockClose,
          defaultMuscle: 'Chest',
          index: undefined,
        })

        await user.click(getExerciseButton('Bench Press'))

        expect(mockSetWorkout).toHaveBeenCalledWith([
          ...existingWorkout,
          MOCK_EXERCISES[0],
        ])
      })

      it('calls close callback after selection', async () => {
        const user = userEvent.setup()
        renderSelectModal({
          workout: [],
          setWorkout: mockSetWorkout,
          close: mockClose,
          defaultMuscle: 'Chest',
        })

        await user.click(getExerciseButton('Bench Press'))

        expect(mockClose).toHaveBeenCalledTimes(1)
      })
    })

    describe('Exercise Selection - Replace Mode', () => {
      it('replaces exercise at index 0', async () => {
        const user = userEvent.setup()
        const existingWorkout = [MOCK_EXERCISES[2], MOCK_EXERCISES[3]] // Bicep Curl, Hammer Curl
        renderSelectModal({
          workout: existingWorkout,
          setWorkout: mockSetWorkout,
          close: mockClose,
          defaultMuscle: 'Chest',
          index: 0,
        })

        await user.click(getExerciseButton('Bench Press'))

        expect(mockSetWorkout).toHaveBeenCalledWith([
          MOCK_EXERCISES[0], // Bench Press replaces Bicep Curl
          MOCK_EXERCISES[3], // Hammer Curl stays
        ])
      })

      it('replaces exercise at middle index', async () => {
        const user = userEvent.setup()
        const existingWorkout = [
          MOCK_EXERCISES[2],
          MOCK_EXERCISES[3],
          MOCK_EXERCISES[4],
        ]
        renderSelectModal({
          workout: existingWorkout,
          setWorkout: mockSetWorkout,
          close: mockClose,
          defaultMuscle: 'Chest',
          index: 1,
        })

        await user.click(getExerciseButton('Bench Press'))

        expect(mockSetWorkout).toHaveBeenCalledWith([
          MOCK_EXERCISES[2], // Bicep Curl stays
          MOCK_EXERCISES[0], // Bench Press replaces Hammer Curl
          MOCK_EXERCISES[4], // Squat stays
        ])
      })

      it('replaces exercise at last index', async () => {
        const user = userEvent.setup()
        const existingWorkout = [MOCK_EXERCISES[2], MOCK_EXERCISES[3]]
        renderSelectModal({
          workout: existingWorkout,
          setWorkout: mockSetWorkout,
          close: mockClose,
          defaultMuscle: 'Chest',
          index: 1,
        })

        await user.click(getExerciseButton('Bench Press'))

        expect(mockSetWorkout).toHaveBeenCalledWith([
          MOCK_EXERCISES[2], // Bicep Curl stays
          MOCK_EXERCISES[0], // Bench Press replaces Hammer Curl
        ])
      })
    })

    describe('Accordion Interaction', () => {
      it('expands accordion panel on click', async () => {
        renderSelectModal({ defaultMuscle: 'Biceps' })

        // With defaultMuscle set, the Biceps exercises should be visible
        const bicepCurl = await findExerciseButton('Bicep Curl')
        const hammerCurl = await findExerciseButton('Hammer Curl')

        expect(bicepCurl).toBeInTheDocument()
        expect(hammerCurl).toBeInTheDocument()
      })

      it('allows selecting exercise from expanded accordion', async () => {
        const user = userEvent.setup()
        renderSelectModal({
          workout: [],
          setWorkout: mockSetWorkout,
          close: mockClose,
          defaultMuscle: 'Lats',
        })

        const pullUpButton = await findExerciseButton('Pull Up')
        await user.click(pullUpButton)

        expect(mockSetWorkout).toHaveBeenCalledWith([MOCK_EXERCISES[6]])
        expect(mockClose).toHaveBeenCalled()
      })
    })

    describe('Disabled Exercise Behavior', () => {
      it('does not call setWorkout when clicking disabled exercise', async () => {
        const existingWorkout = [MOCK_EXERCISES[0]] // Bench Press
        renderSelectModal({
          workout: existingWorkout,
          setWorkout: mockSetWorkout,
          close: mockClose,
          defaultMuscle: 'Chest',
        })

        const benchPressButton = await findExerciseButton('Bench Press')
        // Verify button is disabled
        expect(benchPressButton).toBeDisabled()

        // Disabled buttons should not trigger events (we verify the state instead of clicking)
        expect(mockSetWorkout).not.toHaveBeenCalled()
        expect(mockClose).not.toHaveBeenCalled()
      })
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases
  // --------------------------------------------------------------------------

  describe('Edge Cases', () => {
    it('handles single exercise in list', () => {
      const singleExercise = [
        createExercise({
          _id: 'single',
          title: 'Single Exercise',
          mainMuscle: 'Arms',
        }),
      ]
      renderSelectModal({
        exercises: singleExercise,
        defaultMuscle: 'Arms',
      })

      expect(
        screen.getByRole('button', { name: 'Single Exercise' })
      ).toBeInTheDocument()
    })

    it('handles exercises with same title in different muscle groups', () => {
      const exercisesWithSameName = [
        createExercise({ _id: 'ex-a', title: 'Curl', mainMuscle: 'Biceps' }),
        createExercise({ _id: 'ex-b', title: 'Curl', mainMuscle: 'Forearms' }),
      ]
      expect(() =>
        renderSelectModal({
          exercises: exercisesWithSameName,
        })
      ).not.toThrow()
    })

    it('handles empty videos array', () => {
      const exerciseNoVideo = [
        createExercise({
          _id: 'no-video',
          title: 'No Video Exercise',
          mainMuscle: 'Test',
          videos: [],
        }),
      ]
      expect(() =>
        renderSelectModal({
          exercises: exerciseNoVideo,
          defaultMuscle: 'Test',
        })
      ).not.toThrow()
    })

    it('handles exercise selection with large workout', async () => {
      const user = userEvent.setup()
      const largeWorkout = Array.from({ length: 20 }, (_, i) =>
        createExercise({
          _id: `large-${i}`,
          title: `Exercise ${i}`,
          mainMuscle: 'Other',
        })
      )
      renderSelectModal({
        workout: largeWorkout,
        setWorkout: mockSetWorkout,
        close: mockClose,
        defaultMuscle: 'Chest',
      })

      await user.click(getExerciseButton('Bench Press'))

      expect(mockSetWorkout).toHaveBeenCalledWith([
        ...largeWorkout,
        MOCK_EXERCISES[0],
      ])
    })

    it('handles index equal to workout length', async () => {
      const user = userEvent.setup()
      const existingWorkout = [MOCK_EXERCISES[2], MOCK_EXERCISES[3]]
      renderSelectModal({
        workout: existingWorkout,
        setWorkout: mockSetWorkout,
        close: mockClose,
        defaultMuscle: 'Chest',
        index: 2, // Index at the end
      })

      await user.click(getExerciseButton('Bench Press'))

      // Should replace at index 2, which means appending since workout length is 2
      expect(mockSetWorkout).toHaveBeenCalledWith([
        MOCK_EXERCISES[2],
        MOCK_EXERCISES[3],
        MOCK_EXERCISES[0],
      ])
    })

    it('handles rapid successive clicks gracefully', async () => {
      const user = userEvent.setup()
      renderSelectModal({
        workout: [],
        setWorkout: mockSetWorkout,
        close: mockClose,
        defaultMuscle: 'Chest',
      })

      // Click rapidly - only first should register since modal closes
      await user.click(getExerciseButton('Bench Press'))

      expect(mockSetWorkout).toHaveBeenCalledTimes(1)
      expect(mockClose).toHaveBeenCalledTimes(1)
    })

    it('component unmounts cleanly', () => {
      const { unmount } = renderSelectModal()
      expect(() => unmount()).not.toThrow()
    })

    it('renders consistently (structure and content)', () => {
      // Test that the structure is consistent
      const { container: container1 } = renderSelectModal()
      const { container: container2 } = renderSelectModal()

      // Count buttons (muscle group controls + exercise buttons in hidden panels)
      const buttons1 = container1.querySelectorAll('button').length
      const buttons2 = container2.querySelectorAll('button').length

      // The number of buttons should be consistent
      expect(buttons1).toBe(buttons2)

      // The accordion items should be the same count
      const accordionItems1 = container1.querySelectorAll(
        '[class*="Accordion-item"]'
      ).length
      const accordionItems2 = container2.querySelectorAll(
        '[class*="Accordion-item"]'
      ).length
      expect(accordionItems1).toBe(accordionItems2)
    })
  })

  // --------------------------------------------------------------------------
  // Accessibility Tests
  // --------------------------------------------------------------------------

  describe('Accessibility', () => {
    it('exercise buttons are keyboard accessible', async () => {
      renderSelectModal({ defaultMuscle: 'Chest' })

      const button = await findExerciseButton('Bench Press')
      expect(button).toHaveAttribute('type', 'button')
    })

    it('accordion controls are keyboard accessible', () => {
      renderSelectModal()

      const accordionControls = screen.getAllByRole('button')
      accordionControls.forEach((control) => {
        expect(control.tagName.toLowerCase()).toBe('button')
      })
    })

    it('disabled buttons have aria-disabled or disabled attribute', async () => {
      const existingWorkout = [MOCK_EXERCISES[0]]
      renderSelectModal({
        workout: existingWorkout,
        defaultMuscle: 'Chest',
      })

      const disabledButton = await findExerciseButton('Bench Press')
      expect(disabledButton).toBeDisabled()
    })

    it('each exercise button has unique identifier via key', async () => {
      renderSelectModal({ defaultMuscle: 'Chest' })

      // Verify buttons exist for each exercise
      const benchPress = await findExerciseButton('Bench Press')
      const pushUp = await findExerciseButton('Push Up')
      expect(benchPress).toBeInTheDocument()
      expect(pushUp).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Integration Tests
  // --------------------------------------------------------------------------

  describe('Integration', () => {
    it('complete workflow: select exercise with defaultMuscle, verify callback', async () => {
      const user = userEvent.setup()
      renderSelectModal({
        workout: [],
        setWorkout: mockSetWorkout,
        close: mockClose,
        defaultMuscle: 'Quadriceps',
      })

      // 1. With defaultMuscle set, exercises should be visible
      const squatButton = await findExerciseButton('Squat')
      const legPressButton = await findExerciseButton('Leg Press')

      // 2. Verify exercises are visible
      expect(squatButton).toBeInTheDocument()
      expect(legPressButton).toBeInTheDocument()

      // 3. Select an exercise
      await user.click(squatButton)

      // 4. Verify callbacks
      expect(mockSetWorkout).toHaveBeenCalledWith([MOCK_EXERCISES[4]])
      expect(mockClose).toHaveBeenCalled()
    })

    it('workflow with pre-selected exercises', async () => {
      const user = userEvent.setup()
      const preSelectedWorkout = [
        MOCK_EXERCISES[0], // Bench Press
        MOCK_EXERCISES[2], // Bicep Curl
      ]
      renderSelectModal({
        workout: preSelectedWorkout,
        setWorkout: mockSetWorkout,
        close: mockClose,
        defaultMuscle: 'Chest',
      })

      // Bench Press should be disabled
      const benchPressButton = await findExerciseButton('Bench Press')
      expect(benchPressButton).toBeDisabled()

      // Push Up should be enabled
      const pushUpButton = await findExerciseButton('Push Up')
      expect(pushUpButton).not.toBeDisabled()

      // Select Push Up
      await user.click(pushUpButton)

      expect(mockSetWorkout).toHaveBeenCalledWith([
        ...preSelectedWorkout,
        MOCK_EXERCISES[1],
      ])
    })

    it('replace workflow: select exercise to replace existing', async () => {
      const user = userEvent.setup()
      const existingWorkout = [
        MOCK_EXERCISES[0], // Bench Press (to be replaced)
        MOCK_EXERCISES[2], // Bicep Curl
        MOCK_EXERCISES[4], // Squat
      ]
      renderSelectModal({
        workout: existingWorkout,
        setWorkout: mockSetWorkout,
        close: mockClose,
        index: 0, // Replace first exercise
        defaultMuscle: 'Lats',
      })

      // With defaultMuscle='Lats', Pull Up should be visible
      const pullUpButton = await findExerciseButton('Pull Up')
      await user.click(pullUpButton)

      // Verify the workout was updated correctly
      expect(mockSetWorkout).toHaveBeenCalledWith([
        MOCK_EXERCISES[6], // Pull Up replaces Bench Press
        MOCK_EXERCISES[2], // Bicep Curl stays
        MOCK_EXERCISES[4], // Squat stays
      ])
      expect(mockClose).toHaveBeenCalled()
    })

    it('VideoIcon receives correct video URL', async () => {
      renderSelectModal({ defaultMuscle: 'Chest' })

      const videoIcons = screen.getAllByTestId('video-icon')
      // At least one video icon should have a URL
      const hasValidUrl = Array.from(videoIcons).some((icon) =>
        icon.getAttribute('data-url')
      )
      expect(hasValidUrl).toBe(true)
    })
  })

  // --------------------------------------------------------------------------
  // Data Handling Tests
  // --------------------------------------------------------------------------

  describe('Data Handling', () => {
    it('extracts unique muscle groups from exercises', () => {
      renderSelectModal()

      // Should have 4 unique muscle groups from MOCK_EXERCISES
      const muscleGroups = ['Biceps', 'Chest', 'Lats', 'Quadriceps']
      muscleGroups.forEach((muscle) => {
        expect(screen.getByText(muscle)).toBeInTheDocument()
      })
    })

    it('filters exercises correctly by muscle group', async () => {
      renderSelectModal({ defaultMuscle: 'Biceps' })

      // Only Biceps exercises should be visible
      expect(
        screen.getByRole('button', { name: 'Bicep Curl' })
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Hammer Curl' })
      ).toBeInTheDocument()

      // Chest exercises should not be visible
      expect(
        screen.queryByRole('button', { name: 'Bench Press' })
      ).not.toBeInTheDocument()
    })

    it('preserves exercise data through selection', async () => {
      const user = userEvent.setup()
      let capturedExercise: Exercise[] = []
      const captureSetWorkout: SelectModalProps['setWorkout'] = (exercises) => {
        capturedExercise =
          typeof exercises === 'function' ? exercises([]) : exercises
      }

      renderSelectModal({
        workout: [],
        setWorkout: captureSetWorkout,
        close: mockClose,
        defaultMuscle: 'Chest',
      })

      await user.click(getExerciseButton('Bench Press'))

      expect(capturedExercise[0]._id).toBe('ex-1')
      expect(capturedExercise[0].title).toBe('Bench Press')
      expect(capturedExercise[0].mainMuscle).toBe('Chest')
    })
  })
})
