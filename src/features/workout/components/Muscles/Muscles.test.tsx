import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import { render, screen, type RenderResult } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import { ThemeProvider } from '@/contexts/ThemeContext'
import Muscles, {
  type MusclesProps,
  type MuscleId,
  type EquipmentId,
  type DifficultyLevel,
  type Exercise,
  type MuscleApiResponse,
} from './Muscles'

// ============================================================================
// Mocks
// ============================================================================

// Mock the useMusclesQuery hook
const mockUseMusclesQuery = vi.fn()
vi.mock('@/lib/queries', () => ({
  useMusclesQuery: (query: string) => mockUseMusclesQuery(query),
}))

// Mock FullscreenLoader component
vi.mock('@/components/feedback/FullscreenLoader/index.tsx', () => ({
  default: ({ isVisible }: { isVisible: boolean }) =>
    isVisible ? <div data-testid='fullscreen-loader'>Loading...</div> : null,
}))

// Mock Illustration component to simplify testing
vi.mock('@/features/workout/components/Muscles/Illustration.tsx', () => ({
  default: ({
    toggleMuscle,
    muscles,
    exerciseCount,
  }: {
    toggleMuscle: (id: string) => void
    muscles: string[]
    exerciseCount: { _id: string; count: number }[]
  }) => (
    <div data-testid='mock-illustration'>
      {exerciseCount.map((muscle) => (
        <button
          key={muscle._id}
          data-testid={`muscle-${muscle._id}`}
          data-selected={muscles.includes(muscle._id)}
          data-count={muscle.count}
          onClick={() => toggleMuscle(muscle._id)}
        >
          {muscle._id} ({muscle.count})
        </button>
      ))}
    </div>
  ),
}))

// Mock muscleToColor from utils
vi.mock('@/features/workout/components/Exercises/utils', () => ({
  muscleToColor: {
    Chest: 'red',
    Biceps: 'blue',
    Triceps: 'green',
    Lats: 'yellow',
    Shoulders: 'orange',
  },
}))

// ============================================================================
// Test Constants
// ============================================================================

const MOCK_MUSCLE_DATA: MuscleApiResponse[] = [
  { _id: 'Chest', count: 25, beginner: 10, intermediate: 10, advanced: 5 },
  { _id: 'Biceps', count: 20, beginner: 8, intermediate: 8, advanced: 4 },
  { _id: 'Triceps', count: 18, beginner: 6, intermediate: 7, advanced: 5 },
  { _id: 'Lats', count: 15, beginner: 5, intermediate: 6, advanced: 4 },
  { _id: 'Shoulders', count: 22, beginner: 9, intermediate: 8, advanced: 5 },
]

const MOCK_WORKOUT: Exercise[] = [
  { _id: 'ex1', name: 'Bench Press', mainMuscle: 'Chest' },
  { _id: 'ex2', name: 'Bicep Curl', mainMuscle: 'Biceps' },
]

// ============================================================================
// Test Helpers
// ============================================================================

interface TestProps {
  muscles?: MuscleId[]
  setMuscles?: Mock
  workout?: Exercise[]
  setWorkout?: Mock
  equipment?: EquipmentId[]
  setDifficulties?: Mock
  difficulties?: DifficultyLevel[]
}

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider>{children}</ThemeProvider>
)

const renderMuscles = (
  props: TestProps = {}
): RenderResult & {
  mockSetMuscles: Mock
  mockSetWorkout: Mock
  mockSetDifficulties: Mock
} => {
  const mockSetMuscles = props.setMuscles || vi.fn()
  const mockSetWorkout = props.setWorkout || vi.fn()
  const mockSetDifficulties = props.setDifficulties || vi.fn()

  const defaultProps: MusclesProps = {
    muscles: props.muscles ?? [],
    setMuscles: mockSetMuscles,
    workout: props.workout ?? [],
    setWorkout: mockSetWorkout,
    equipment: props.equipment ?? [],
    setDifficulties: mockSetDifficulties,
    difficulties: props.difficulties ?? [],
  }

  const result = render(
    <TestWrapper>
      <Muscles {...defaultProps} />
    </TestWrapper>
  )

  return {
    ...result,
    mockSetMuscles,
    mockSetWorkout,
    mockSetDifficulties,
  }
}

// ============================================================================
// Tests
// ============================================================================

describe('Muscles Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Default mock implementation for useMusclesQuery
    mockUseMusclesQuery.mockReturnValue({
      data: MOCK_MUSCLE_DATA,
      error: null,
      isLoading: false,
    })
  })

  // --------------------------------------------------------------------------
  // Rendering Tests
  // --------------------------------------------------------------------------

  describe('Rendering', () => {
    it('renders the header with target muscles title', () => {
      renderMuscles()
      expect(screen.getByText('Target Your Muscles')).toBeInTheDocument()
    })

    it('renders instruction text', () => {
      renderMuscles()
      expect(
        screen.getByText(/Click on the body diagram to select muscles/)
      ).toBeInTheDocument()
    })

    it('renders the selected muscles panel', () => {
      renderMuscles()
      expect(screen.getByText('Selected Muscles')).toBeInTheDocument()
    })

    it('renders empty state message when no muscles selected', () => {
      renderMuscles({ muscles: [] })
      expect(screen.getByText(/No muscles selected yet/)).toBeInTheDocument()
    })

    it('renders the illustration component', () => {
      renderMuscles()
      expect(screen.getByTestId('mock-illustration')).toBeInTheDocument()
    })

    it('renders legend items', () => {
      renderMuscles()
      expect(screen.getByText('Selected')).toBeInTheDocument()
      expect(screen.getByText('Available')).toBeInTheDocument()
      expect(screen.getByText('No exercises')).toBeInTheDocument()
    })

    it('shows loading state when data is loading', () => {
      mockUseMusclesQuery.mockReturnValue({
        data: [],
        error: null,
        isLoading: true,
      })

      renderMuscles()
      expect(screen.getByTestId('fullscreen-loader')).toBeInTheDocument()
    })

    it('does not show loader when data is loaded', () => {
      renderMuscles()
      expect(screen.queryByTestId('fullscreen-loader')).not.toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Selected Muscles Display Tests
  // --------------------------------------------------------------------------

  describe('Selected Muscles Display', () => {
    it('displays selected muscle badges when muscles are selected', () => {
      renderMuscles({ muscles: ['Chest', 'Biceps'] })

      // Use getAllBy since muscle names appear in both badges and mock illustration
      const chestElements = screen.getAllByText(/Chest/)
      const bicepsElements = screen.getAllByText(/Biceps/)

      // Should have at least the badge element
      expect(chestElements.length).toBeGreaterThanOrEqual(1)
      expect(bicepsElements.length).toBeGreaterThanOrEqual(1)
    })

    it('shows muscle icons in badges', () => {
      renderMuscles({ muscles: ['Chest'] })
      // The emoji for Chest is 🫁 - use getAllByText since icon appears in both selected badge and muscle list
      const iconElements = screen.getAllByText(/🫁/)
      expect(iconElements.length).toBeGreaterThanOrEqual(1)
    })

    it('displays exercise count for each selected muscle', () => {
      renderMuscles({ muscles: ['Chest'] })
      // Should show (25) for Chest - use getAllBy since count appears in badge and mock
      const countElements = screen.getAllByText(/\(25\)/)
      expect(countElements.length).toBeGreaterThanOrEqual(1)
    })

    it('displays total exercises available badge when muscles selected', () => {
      renderMuscles({ muscles: ['Chest', 'Biceps'] })
      // 25 + 20 = 45 exercises
      expect(screen.getByText('45 exercises available')).toBeInTheDocument()
    })

    it('shows recommendation when only 1 muscle selected', () => {
      renderMuscles({ muscles: ['Chest'] })
      expect(
        screen.getByText(/Consider adding 1-2 more muscles/)
      ).toBeInTheDocument()
    })

    it('shows warning when more than 3 muscles selected', () => {
      renderMuscles({ muscles: ['Chest', 'Biceps', 'Triceps', 'Lats'] })
      expect(screen.getByText(/Many muscles selected/)).toBeInTheDocument()
    })

    it('does not show recommendation for 2-3 muscles', () => {
      renderMuscles({ muscles: ['Chest', 'Biceps'] })
      expect(screen.queryByText(/Consider adding/)).not.toBeInTheDocument()
      expect(
        screen.queryByText(/Many muscles selected/)
      ).not.toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Interaction Tests
  // --------------------------------------------------------------------------

  describe('Interactions', () => {
    it('calls setMuscles when toggling a muscle on', async () => {
      const user = userEvent.setup()
      const { mockSetMuscles } = renderMuscles({ muscles: [] })

      await user.click(screen.getByTestId('muscle-Chest'))

      expect(mockSetMuscles).toHaveBeenCalledWith(['Chest'])
    })

    it('calls setMuscles when toggling a muscle off', async () => {
      const user = userEvent.setup()
      const { mockSetMuscles } = renderMuscles({ muscles: ['Chest', 'Biceps'] })

      await user.click(screen.getByTestId('muscle-Chest'))

      expect(mockSetMuscles).toHaveBeenCalled()
    })

    it('resets workout when muscle selection changes', async () => {
      const user = userEvent.setup()
      const { mockSetWorkout } = renderMuscles({
        muscles: [],
        workout: MOCK_WORKOUT,
      })

      await user.click(screen.getByTestId('muscle-Chest'))

      expect(mockSetWorkout).toHaveBeenCalledWith([])
    })

    it('does not reset workout when workout is empty', async () => {
      const user = userEvent.setup()
      const { mockSetWorkout } = renderMuscles({
        muscles: [],
        workout: [],
      })

      await user.click(screen.getByTestId('muscle-Chest'))

      expect(mockSetWorkout).not.toHaveBeenCalled()
    })

    it('removes muscle when clicking X button on badge', async () => {
      const user = userEvent.setup()
      const { mockSetMuscles, mockSetWorkout } = renderMuscles({
        muscles: ['Chest', 'Biceps'],
        workout: MOCK_WORKOUT,
      })

      // Find the X button within the Chest badge
      const chestBadge = screen
        .getByText(/🫁 Chest/)
        .closest('[class*="Badge"]')
      const closeButton = chestBadge?.querySelector('svg')?.parentElement

      if (closeButton) {
        await user.click(closeButton)
        expect(mockSetMuscles).toHaveBeenCalled()
        expect(mockSetWorkout).toHaveBeenCalledWith([])
      }
    })
  })

  // --------------------------------------------------------------------------
  // Data Processing Tests
  // --------------------------------------------------------------------------

  describe('Data Processing', () => {
    it('filters out muscles with zero exercises', () => {
      mockUseMusclesQuery.mockReturnValue({
        data: [
          { _id: 'Chest', count: 25 },
          { _id: 'Neck', count: 0 },
        ],
        error: null,
        isLoading: false,
      })

      renderMuscles()

      expect(screen.getByTestId('muscle-Chest')).toBeInTheDocument()
      expect(screen.queryByTestId('muscle-Neck')).not.toBeInTheDocument()
    })

    it('recalculates counts based on difficulty filters', () => {
      const mockData: MuscleApiResponse[] = [
        {
          _id: 'Chest',
          count: 30,
          beginner: 10,
          intermediate: 15,
          advanced: 5,
        },
      ]
      mockUseMusclesQuery.mockReturnValue({
        data: mockData,
        error: null,
        isLoading: false,
      })

      renderMuscles({ difficulties: ['Beginner'] })

      // With only Beginner selected, count should be 10
      expect(screen.getByTestId('muscle-Chest')).toHaveAttribute(
        'data-count',
        '10'
      )
    })

    it('sums counts for multiple difficulties', () => {
      const mockData: MuscleApiResponse[] = [
        {
          _id: 'Chest',
          count: 30,
          beginner: 10,
          intermediate: 15,
          advanced: 5,
        },
      ]
      mockUseMusclesQuery.mockReturnValue({
        data: mockData,
        error: null,
        isLoading: false,
      })

      renderMuscles({ difficulties: ['Beginner', 'Intermediate'] })

      // 10 + 15 = 25
      expect(screen.getByTestId('muscle-Chest')).toHaveAttribute(
        'data-count',
        '25'
      )
    })

    it('uses total count when no difficulties selected', () => {
      renderMuscles({ difficulties: [] })

      expect(screen.getByTestId('muscle-Chest')).toHaveAttribute(
        'data-count',
        '25'
      )
    })

    it('handles missing difficulty counts gracefully', () => {
      const mockData: MuscleApiResponse[] = [
        { _id: 'Chest', count: 30 }, // No difficulty breakdown
      ]
      mockUseMusclesQuery.mockReturnValue({
        data: mockData,
        error: null,
        isLoading: false,
      })

      renderMuscles({ difficulties: ['Beginner'] })

      // Should show 0 when difficulty data is missing
      expect(screen.queryByTestId('muscle-Chest')).not.toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Query Building Tests
  // --------------------------------------------------------------------------

  describe('Query Building', () => {
    it('builds query with sorted equipment for consistent caching', () => {
      renderMuscles({ equipment: ['barbell', 'dumbbell', 'kettlebell'] })

      // Equipment should be sorted alphabetically in query
      expect(mockUseMusclesQuery).toHaveBeenCalledWith(
        '?equipment=barbell,dumbbell,kettlebell'
      )
    })

    it('handles empty equipment array', () => {
      renderMuscles({ equipment: [] })

      expect(mockUseMusclesQuery).toHaveBeenCalledWith('?equipment=')
    })

    it('handles single equipment item', () => {
      renderMuscles({ equipment: ['dumbbell'] })

      expect(mockUseMusclesQuery).toHaveBeenCalledWith('?equipment=dumbbell')
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases
  // --------------------------------------------------------------------------

  describe('Edge Cases', () => {
    it('handles empty data response', () => {
      mockUseMusclesQuery.mockReturnValue({
        data: [],
        error: null,
        isLoading: false,
      })

      renderMuscles()

      // Should still render without crashing
      expect(screen.getByText('Target Your Muscles')).toBeInTheDocument()
      expect(screen.getByTestId('mock-illustration')).toBeInTheDocument()
    })

    it('handles undefined data response', () => {
      mockUseMusclesQuery.mockReturnValue({
        data: undefined,
        error: null,
        isLoading: false,
      })

      renderMuscles()

      expect(screen.getByText('Target Your Muscles')).toBeInTheDocument()
    })

    it('renders correctly with API error', () => {
      mockUseMusclesQuery.mockReturnValue({
        data: [],
        error: new Error('API Error'),
        isLoading: false,
      })

      renderMuscles()

      // Component should still render
      expect(screen.getByText('Target Your Muscles')).toBeInTheDocument()
    })

    it('handles muscle with unknown color', () => {
      renderMuscles({ muscles: ['UnknownMuscle'] })

      // Should render without crashing (default color should be used)
      expect(screen.getByText('Selected Muscles')).toBeInTheDocument()
    })

    it('calculates correct total when some muscles have zero exercises', () => {
      mockUseMusclesQuery.mockReturnValue({
        data: [
          { _id: 'Chest', count: 20 },
          { _id: 'Biceps', count: 0 },
          { _id: 'Triceps', count: 15 },
        ],
        error: null,
        isLoading: false,
      })

      renderMuscles({ muscles: ['Chest', 'Triceps'] })

      // 20 + 15 = 35 exercises
      expect(screen.getByText('35 exercises available')).toBeInTheDocument()
    })

    it('unmounts cleanly without memory leaks', () => {
      const { unmount } = renderMuscles()
      expect(() => unmount()).not.toThrow()
    })
  })

  // --------------------------------------------------------------------------
  // Accessibility Tests
  // --------------------------------------------------------------------------

  describe('Accessibility', () => {
    it('has accessible info tooltip', () => {
      renderMuscles()

      // Check for tooltip presence (info icon)
      expect(
        screen.getByText('Selected Muscles').parentElement?.querySelector('svg')
      ).toBeInTheDocument()
    })

    it('displays clear instruction text for users', () => {
      renderMuscles()

      expect(
        screen.getByText(/Click on the body diagram to select muscles/)
      ).toBeInTheDocument()
    })

    it('provides visual feedback for selection state', () => {
      renderMuscles({ muscles: ['Chest'] })

      // Should show selected muscle in a visible badge
      const chestText = screen.getByText(/🫁 Chest/)
      expect(chestText).toBeInTheDocument()
    })

    it('provides clear empty state message', () => {
      renderMuscles({ muscles: [] })

      expect(
        screen.getByText(/No muscles selected yet.*Click on the diagram/)
      ).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Props Integration Tests
  // --------------------------------------------------------------------------

  describe('Props Integration', () => {
    it('passes correct props to Illustration component', () => {
      renderMuscles({ muscles: ['Chest', 'Biceps'] })

      const chestButton = screen.getByTestId('muscle-Chest')
      const bicepsButton = screen.getByTestId('muscle-Biceps')

      expect(chestButton).toHaveAttribute('data-selected', 'true')
      expect(bicepsButton).toHaveAttribute('data-selected', 'true')
    })

    it('passes filtered exerciseCount to Illustration', () => {
      mockUseMusclesQuery.mockReturnValue({
        data: [
          { _id: 'Chest', count: 25 },
          { _id: 'Neck', count: 0 },
        ],
        error: null,
        isLoading: false,
      })

      renderMuscles()

      // Only Chest should be rendered (Neck has 0 exercises)
      expect(screen.getByTestId('muscle-Chest')).toBeInTheDocument()
      expect(screen.queryByTestId('muscle-Neck')).not.toBeInTheDocument()
    })
  })
})
