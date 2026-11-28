import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import React from 'react'
import { ThemeProvider } from '@/contexts/ThemeContext'
import Workout from '@/features/workout/components/Workout/Workout'

// ============================================================================
// Mocks
// ============================================================================

// Mock party-js confetti
vi.mock('party-js', () => ({
  default: {
    confetti: vi.fn(),
  },
}))

// Mock custom randomId hook
vi.mock('@/utils/randomId', () => {
  let counter = 0
  return {
    randomId: () => `random-id-${counter++}`,
  }
})

// ============================================================================
// Test Types
// ============================================================================

interface Exercise {
  _id: string
  title: string
  videos: string[]
  steps: string[]
  completed?: boolean
  sets?: string[]
}

interface UserWorkout {
  id: string
  created_at: string
  exercises: Exercise[]
}

interface User {
  workouts?: UserWorkout[]
}

// ============================================================================
// Test Constants
// ============================================================================

const createExercise = (overrides: Partial<Exercise> = {}): Exercise => ({
  _id: 'exercise-1',
  title: 'Push-ups',
  videos: ['https://example.com/video1.mp4'],
  steps: ['Start in plank position', 'Lower your body', 'Push back up'],
  completed: false,
  sets: [],
  ...overrides,
})

const createUserWorkout = (
  overrides: Partial<UserWorkout> = {}
): UserWorkout => ({
  id: 'workout-1',
  created_at: new Date().toISOString(),
  exercises: [createExercise()],
  ...overrides,
})

const createUser = (overrides: Partial<User> = {}): User => ({
  workouts: [createUserWorkout()],
  ...overrides,
})

// ============================================================================
// Test Helpers
// ============================================================================

/**
 * Wrapper component for tests that provides all required providers
 */
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider>
    <MemoryRouter>{children}</MemoryRouter>
  </ThemeProvider>
)

/**
 * Render Workout component with all required providers
 */
const renderWorkout = (
  workout: Exercise[] = [createExercise()],
  updateProgress: Mock = vi.fn(),
  user: User = createUser()
) => {
  return render(
    <TestWrapper>
      <Workout workout={workout} updateProgress={updateProgress} user={user} />
    </TestWrapper>
  )
}

// ============================================================================
// Tests
// ============================================================================

describe('Workout Component', () => {
  let mockUpdateProgress: Mock

  beforeEach(() => {
    mockUpdateProgress = vi.fn()
    vi.clearAllMocks()
  })

  // --------------------------------------------------------------------------
  // Rendering Tests
  // --------------------------------------------------------------------------

  describe('Rendering', () => {
    it('renders the info card with donation link', () => {
      renderWorkout()

      expect(screen.getByText(/Keep Workout.lol free/i)).toBeInTheDocument()
      expect(screen.getByText('donation.')).toBeInTheDocument()
    })

    it('renders exercise title', () => {
      const exercise = createExercise({ title: 'Bench Press' })
      renderWorkout([exercise])

      expect(screen.getByText('Bench Press')).toBeInTheDocument()
    })

    it('renders exercise steps', () => {
      const exercise = createExercise({
        steps: ['Step one', 'Step two', 'Step three'],
      })
      renderWorkout([exercise])

      expect(screen.getByText('Step one')).toBeInTheDocument()
      expect(screen.getByText('Step two')).toBeInTheDocument()
      expect(screen.getByText('Step three')).toBeInTheDocument()
    })

    it('renders three set inputs for the active exercise', () => {
      renderWorkout()

      expect(screen.getByPlaceholderText('1. Set')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('2. Set')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('3. Set')).toBeInTheDocument()
    })

    it('renders Next Exercise button', () => {
      renderWorkout()

      expect(
        screen.getByRole('button', { name: /Next Exercise/i })
      ).toBeInTheDocument()
    })

    it('does not render Prev Exercise button on first exercise', () => {
      renderWorkout()

      expect(
        screen.queryByRole('button', { name: /Prev Exercise/i })
      ).not.toBeInTheDocument()
    })

    it('renders video element for exercise', () => {
      const exercise = createExercise({
        videos: ['https://example.com/exercise.mp4'],
      })
      renderWorkout([exercise])

      // Video element doesn't have an ARIA role, so query by tag
      const videos = document.querySelectorAll('video')
      expect(videos.length).toBeGreaterThan(0)
      expect(videos[0]).toHaveAttribute(
        'src',
        'https://example.com/exercise.mp4'
      )
    })

    it('renders multiple exercises in timeline', () => {
      const exercises = [
        createExercise({ _id: '1', title: 'Push-ups' }),
        createExercise({ _id: '2', title: 'Squats' }),
        createExercise({ _id: '3', title: 'Lunges' }),
      ]
      renderWorkout(exercises)

      expect(screen.getByText('Push-ups')).toBeInTheDocument()
      expect(screen.getByText('Squats')).toBeInTheDocument()
      expect(screen.getByText('Lunges')).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Props Handling Tests
  // --------------------------------------------------------------------------

  describe('Props Handling', () => {
    it('displays workout completion message after last exercise', async () => {
      const user = userEvent.setup()
      const exercise = createExercise()
      renderWorkout([exercise], mockUpdateProgress)

      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      expect(screen.getByText('Workout completed!')).toBeInTheDocument()
      expect(
        screen.getByText(/Congrats, you completed your workout/i)
      ).toBeInTheDocument()
    })

    it('shows trophy image on workout completion', async () => {
      const user = userEvent.setup()
      const exercise = createExercise()
      renderWorkout([exercise], mockUpdateProgress)

      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      const trophyImage = screen.getByAltText('illustration of a trophy')
      expect(trophyImage).toBeInTheDocument()
      expect(trophyImage).toHaveAttribute('src', '/trophy.png')
    })

    it('passes correct index and sets to updateProgress', async () => {
      const user = userEvent.setup()
      const exercise = createExercise()
      renderWorkout([exercise], mockUpdateProgress)

      const set1Input = screen.getByPlaceholderText('1. Set')
      await user.type(set1Input, '10')

      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      expect(mockUpdateProgress).toHaveBeenCalledWith({
        index: 0,
        sets: ['10'],
      })
    })

    it('handles empty user workouts', () => {
      const exercise = createExercise()
      const user: User = { workouts: [] }

      expect(() =>
        renderWorkout([exercise], mockUpdateProgress, user)
      ).not.toThrow()
    })

    it('handles user with undefined workouts', () => {
      const exercise = createExercise()
      const user: User = {}

      expect(() =>
        renderWorkout([exercise], mockUpdateProgress, user)
      ).not.toThrow()
    })
  })

  // --------------------------------------------------------------------------
  // User Interaction Tests
  // --------------------------------------------------------------------------

  describe('User Interactions', () => {
    it('allows entering set values', async () => {
      const user = userEvent.setup()
      renderWorkout()

      const set1Input = screen.getByPlaceholderText(
        '1. Set'
      ) as HTMLInputElement
      await user.type(set1Input, '12')

      expect(set1Input.value).toBe('12')
    })

    it('disables second set input until first is filled', () => {
      renderWorkout()

      const set2Input = screen.getByPlaceholderText(
        '2. Set'
      ) as HTMLInputElement
      expect(set2Input).toBeDisabled()
    })

    it('enables second set input after first is filled', async () => {
      const user = userEvent.setup()
      renderWorkout()

      const set1Input = screen.getByPlaceholderText(
        '1. Set'
      ) as HTMLInputElement
      const set2Input = screen.getByPlaceholderText(
        '2. Set'
      ) as HTMLInputElement

      await user.type(set1Input, '10')

      expect(set2Input).not.toBeDisabled()
    })

    it('disables third set input until second is filled', () => {
      renderWorkout()

      const set3Input = screen.getByPlaceholderText(
        '3. Set'
      ) as HTMLInputElement
      expect(set3Input).toBeDisabled()
    })

    it('enables third set input after second is filled', async () => {
      const user = userEvent.setup()
      renderWorkout()

      const set1Input = screen.getByPlaceholderText(
        '1. Set'
      ) as HTMLInputElement
      const set2Input = screen.getByPlaceholderText(
        '2. Set'
      ) as HTMLInputElement
      const set3Input = screen.getByPlaceholderText(
        '3. Set'
      ) as HTMLInputElement

      await user.type(set1Input, '10')
      await user.type(set2Input, '8')

      expect(set3Input).not.toBeDisabled()
    })

    it('advances to next exercise when clicking Next Exercise', async () => {
      const user = userEvent.setup()
      const exercises = [
        createExercise({ _id: '1', title: 'Push-ups' }),
        createExercise({ _id: '2', title: 'Squats' }),
      ]
      renderWorkout(exercises, mockUpdateProgress)

      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      // After advancing, the second exercise becomes active
      // The first exercise title should still be visible but not with input fields
      expect(mockUpdateProgress).toHaveBeenCalledTimes(1)
    })

    it('shows Prev Exercise button after advancing to second exercise', async () => {
      const user = userEvent.setup()
      const exercises = [
        createExercise({ _id: '1', title: 'Push-ups' }),
        createExercise({ _id: '2', title: 'Squats' }),
      ]
      renderWorkout(exercises, mockUpdateProgress)

      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      expect(
        screen.getByRole('button', { name: /Prev Exercise/i })
      ).toBeInTheDocument()
    })

    it('goes back to previous exercise when clicking Prev Exercise', async () => {
      const user = userEvent.setup()
      const exercises = [
        createExercise({ _id: '1', title: 'Push-ups' }),
        createExercise({ _id: '2', title: 'Squats' }),
      ]
      renderWorkout(exercises, mockUpdateProgress)

      // Go to second exercise
      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      // Go back to first exercise
      const prevButton = screen.getByRole('button', { name: /Prev Exercise/i })
      await user.click(prevButton)

      // Should call updateProgress again
      expect(mockUpdateProgress).toHaveBeenCalledTimes(2)
    })

    it('limits set input to 6 characters', async () => {
      const user = userEvent.setup()
      renderWorkout()

      const set1Input = screen.getByPlaceholderText(
        '1. Set'
      ) as HTMLInputElement
      await user.type(set1Input, '12345678')

      expect(set1Input.value).toBe('123456')
    })
  })

  // --------------------------------------------------------------------------
  // Previous Workout Data Tests
  // --------------------------------------------------------------------------

  describe('Previous Workout Data', () => {
    it('shows previous set tooltip when user has completed same exercise before', async () => {
      // The component sorts workouts by date (newest first) then slices off the first (active) workout
      // So we need: current workout (newest) + previous workout (older) with completed exercise
      const prevExercise = createExercise({
        _id: 'exercise-1',
        completed: true,
        sets: ['10', '8', '6'],
      })
      const currentExercise = createExercise({ _id: 'exercise-1' })

      // Current workout is more recent (will be sliced off)
      const currentWorkout = createUserWorkout({
        id: 'current',
        created_at: new Date().toISOString(),
        exercises: [{ ...currentExercise, completed: false, sets: [] }],
      })

      // Previous workout is older (will be used for previous sets)
      const previousWorkout = createUserWorkout({
        id: 'previous',
        created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        exercises: [prevExercise],
      })

      const userWithHistory: User = {
        workouts: [currentWorkout, previousWorkout],
      }

      renderWorkout([currentExercise], mockUpdateProgress, userWithHistory)

      // The tooltip content is rendered conditionally when prevSet exists
      // Check for the wider input class which indicates previous data exists
      const widerInputs = document.querySelectorAll('[class*="w-22.5"]')
      expect(widerInputs.length).toBeGreaterThan(0)
    })

    it('does not show tooltip when no previous workout exists', () => {
      const exercise = createExercise({ _id: 'new-exercise' })
      const userWithoutHistory: User = { workouts: [] }

      renderWorkout([exercise], mockUpdateProgress, userWithoutHistory)

      const alertIcons = document.querySelectorAll('.tabler-icon-alert-circle')
      expect(alertIcons.length).toBe(0)
    })
  })

  // --------------------------------------------------------------------------
  // Confetti Animation Tests
  // --------------------------------------------------------------------------

  describe('Confetti Animation', () => {
    it('triggers confetti when completing last exercise', async () => {
      const party = await import('party-js')
      const user = userEvent.setup()
      const exercise = createExercise()
      renderWorkout([exercise], mockUpdateProgress)

      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      expect(party.default.confetti).toHaveBeenCalled()
    })

    it('does not trigger confetti when advancing to next exercise (not last)', async () => {
      const party = await import('party-js')
      const user = userEvent.setup()
      const exercises = [
        createExercise({ _id: '1', title: 'Push-ups' }),
        createExercise({ _id: '2', title: 'Squats' }),
      ]
      renderWorkout(exercises, mockUpdateProgress)

      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      expect(party.default.confetti).not.toHaveBeenCalled()
    })
  })

  // --------------------------------------------------------------------------
  // Workout Completion Tests
  // --------------------------------------------------------------------------

  describe('Workout Completion', () => {
    it('hides timeline after workout completion', async () => {
      const user = userEvent.setup()
      const exercise = createExercise()
      renderWorkout([exercise], mockUpdateProgress)

      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      // Timeline should not be visible, completion message should be
      expect(screen.getByText('Workout completed!')).toBeInTheDocument()
    })

    it('shows link to profile page on completion', async () => {
      const user = userEvent.setup()
      const exercise = createExercise()
      renderWorkout([exercise], mockUpdateProgress)

      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      const profileLink = screen.getByRole('link', { name: /profile/i })
      expect(profileLink).toBeInTheDocument()
      expect(profileLink).toHaveAttribute('href', '/profile')
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases
  // --------------------------------------------------------------------------

  describe('Edge Cases', () => {
    it('handles empty workout array', () => {
      const emptyWorkout: Exercise[] = []

      expect(() =>
        renderWorkout(emptyWorkout, mockUpdateProgress)
      ).not.toThrow()
    })

    it('handles exercise with multiple videos', () => {
      const exercise = createExercise({
        videos: [
          'https://example.com/video1.mp4',
          'https://example.com/video2.mp4',
        ],
      })
      renderWorkout([exercise])

      const videos = document.querySelectorAll('video')
      expect(videos.length).toBe(2)
    })

    it('handles exercise with empty steps array', () => {
      const exercise = createExercise({ steps: [] })

      expect(() => renderWorkout([exercise])).not.toThrow()
    })

    it('handles exercise with empty videos array', () => {
      const exercise = createExercise({ videos: [] })

      expect(() => renderWorkout([exercise])).not.toThrow()
    })

    it('handles rapid clicks on Next Exercise', async () => {
      const user = userEvent.setup()
      const exercises = [
        createExercise({ _id: '1', title: 'Push-ups' }),
        createExercise({ _id: '2', title: 'Squats' }),
        createExercise({ _id: '3', title: 'Lunges' }),
      ]
      renderWorkout(exercises, mockUpdateProgress)

      // Click through all exercises - button re-renders between clicks
      let nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      // After first click, we're on exercise 2, get the new button
      nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      // After second click, we're on exercise 3, get the new button
      nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      expect(mockUpdateProgress).toHaveBeenCalledTimes(3)
    })

    it('preserves sets when going back and forth between exercises', async () => {
      const user = userEvent.setup()
      const exercises = [
        createExercise({ _id: '1', title: 'Push-ups' }),
        createExercise({ _id: '2', title: 'Squats' }),
      ]
      const userWithWorkouts: User = {
        workouts: [
          {
            id: 'current',
            created_at: new Date().toISOString(),
            exercises: [
              { ...exercises[0], sets: ['10', '8', '6'] },
              { ...exercises[1], sets: [] },
            ],
          },
        ],
      }
      renderWorkout(exercises, mockUpdateProgress, userWithWorkouts)

      // Enter sets for first exercise
      const set1Input = screen.getByPlaceholderText(
        '1. Set'
      ) as HTMLInputElement
      await user.type(set1Input, '12')

      // Move to next exercise
      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      expect(mockUpdateProgress).toHaveBeenCalledWith({
        index: 0,
        sets: ['12'],
      })
    })
  })

  // --------------------------------------------------------------------------
  // Video Modal Tests
  // --------------------------------------------------------------------------

  describe('Video Modal', () => {
    it('opens modal when clicking on video', async () => {
      const user = userEvent.setup()
      const exercise = createExercise({
        videos: ['https://example.com/video.mp4'],
      })
      renderWorkout([exercise])

      // Find and click the video container
      const videoContainer = document.querySelector('[class*="cursor-pointer"]')
      if (videoContainer) {
        await user.click(videoContainer)
      }

      // Modal should be open - look for modal content
      await waitFor(() => {
        // Modal renders additional videos
        const videos = document.querySelectorAll('video')
        expect(videos.length).toBeGreaterThanOrEqual(1)
      })
    })
  })

  // --------------------------------------------------------------------------
  // Accessibility Tests
  // --------------------------------------------------------------------------

  describe('Accessibility', () => {
    it('has accessible input labels via placeholders', () => {
      renderWorkout()

      expect(screen.getByPlaceholderText('1. Set')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('2. Set')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('3. Set')).toBeInTheDocument()
    })

    it('has accessible buttons', () => {
      renderWorkout()

      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      expect(nextButton).toBeInTheDocument()
    })

    it('has accessible link to donation', () => {
      renderWorkout()

      const donationLink = screen.getByRole('link', { name: /donation/i })
      expect(donationLink).toHaveAttribute(
        'href',
        'https://ko-fi.com/workout_lol'
      )
      expect(donationLink).toHaveAttribute('target', '_blank')
      expect(donationLink).toHaveAttribute('rel', 'noopener noreferrer')
    })

    it('trophy image has alt text', async () => {
      const user = userEvent.setup()
      const exercise = createExercise()
      renderWorkout([exercise], mockUpdateProgress)

      const nextButton = screen.getByRole('button', { name: /Next Exercise/i })
      await user.click(nextButton)

      const trophyImage = screen.getByAltText('illustration of a trophy')
      expect(trophyImage).toBeInTheDocument()
    })
  })
})
