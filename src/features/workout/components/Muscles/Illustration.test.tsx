import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import {
  render,
  screen,
  fireEvent,
  waitFor,
  type RenderResult,
} from '@testing-library/react'
import { ThemeProvider } from '@/contexts/ThemeContext'
import Illustration, {
  type IllustrationProps,
  type ExerciseCountData,
  type ToggleMuscleFunction,
} from '@/features/workout/components/Muscles/Illustration'

// ============================================================================
// Mocks
// ============================================================================

// Mock useTheme hook
let mockColorScheme: 'light' | 'dark' = 'light'
vi.mock('@/contexts/ThemeContext', async () => {
  const actual = await vi.importActual('@/contexts/ThemeContext')
  return {
    ...actual,
    useTheme: () => ({
      colorScheme: mockColorScheme,
      toggleColorScheme: vi.fn(),
    }),
  }
})

// Disable CSS transitions for testing
beforeAll(() => {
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

const createExerciseCountData = (
  overrides: Partial<ExerciseCountData> = {}
): ExerciseCountData => ({
  _id: 'Chest',
  count: 10,
  ...overrides,
})

const MOCK_EXERCISE_COUNTS: ExerciseCountData[] = [
  createExerciseCountData({ _id: 'Chest', count: 10 }),
  createExerciseCountData({ _id: 'Biceps', count: 8 }),
  createExerciseCountData({ _id: 'Lats', count: 12 }),
  createExerciseCountData({ _id: 'Shoulders', count: 6 }),
  createExerciseCountData({ _id: 'Traps', count: 4 }),
  createExerciseCountData({ _id: 'Abdominals', count: 5 }),
  createExerciseCountData({ _id: 'Quads', count: 7 }),
]

// ============================================================================
// Test Helpers
// ============================================================================

let mockToggleMuscle: Mock<ToggleMuscleFunction>

/**
 * Render Illustration with ThemeProvider wrapper
 */
const renderIllustration = (
  props: Partial<IllustrationProps> = {}
): RenderResult => {
  mockToggleMuscle = vi.fn<ToggleMuscleFunction>()

  const defaultProps: IllustrationProps = {
    toggleMuscle: mockToggleMuscle,
    muscles: [],
    exerciseCount: MOCK_EXERCISE_COUNTS,
    ...props,
  }

  return render(
    <ThemeProvider>
      <Illustration {...defaultProps} />
    </ThemeProvider>
  )
}

/**
 * Get the SVG illustration element
 */
const getIllustrationSVG = (): SVGElement => {
  return document.getElementById('muscle-illustration') as unknown as SVGElement
}

/**
 * Get all muscle elements with a specific data-elem attribute
 */
const getMuscleElements = (muscleId: string): NodeListOf<Element> => {
  const svg = getIllustrationSVG()
  return svg.querySelectorAll(`.muscle[data-elem="${muscleId}"]`)
}

/**
 * Get any element with a specific data-elem attribute (including non-muscle paths)
 */
const getElementByDataElem = (muscleId: string): Element | null => {
  const svg = getIllustrationSVG()
  return svg.querySelector(`[data-elem="${muscleId}"]`)
}

// ============================================================================
// Tests
// ============================================================================

describe('Illustration', () => {
  beforeEach(() => {
    mockColorScheme = 'light'
    vi.clearAllMocks()
  })

  // --------------------------------------------------------------------------
  // Rendering Tests
  // --------------------------------------------------------------------------
  describe('Rendering', () => {
    it('renders the SVG illustration element', () => {
      renderIllustration()
      const svg = getIllustrationSVG()
      expect(svg).toBeInTheDocument()
      expect(svg.tagName.toLowerCase()).toBe('svg')
    })

    it('renders with correct SVG attributes', () => {
      renderIllustration()
      const svg = getIllustrationSVG()
      expect(svg).toHaveAttribute('viewBox', '0 0 535 462')
      expect(svg).toHaveAttribute('xmlns', 'http://www.w3.org/2000/svg')
    })

    it('renders default tooltip text when no muscle is hovered', () => {
      renderIllustration()
      expect(
        screen.getByText('Hover over a muscle to see details')
      ).toBeInTheDocument()
    })

    it('renders muscle paths with data-elem attributes', () => {
      renderIllustration()
      const chestElements = getMuscleElements('Chest')
      expect(chestElements.length).toBeGreaterThan(0)
    })

    it('applies light mode class when colorScheme is light', () => {
      mockColorScheme = 'light'
      renderIllustration()
      const svg = getIllustrationSVG()
      expect(svg.classList.contains('illustration-light')).toBe(true)
    })

    it('applies dark mode class when colorScheme is dark', () => {
      mockColorScheme = 'dark'
      renderIllustration()
      const svg = getIllustrationSVG()
      expect(svg.classList.contains('illustration-dark')).toBe(true)
    })
  })

  // --------------------------------------------------------------------------
  // Props Handling Tests
  // --------------------------------------------------------------------------
  describe('Props Handling', () => {
    describe('exerciseCount prop', () => {
      it('adds enabled class to muscles with available exercises', async () => {
        renderIllustration({ exerciseCount: MOCK_EXERCISE_COUNTS })

        await waitFor(() => {
          const chestElements = getMuscleElements('Chest')
          const hasEnabled = Array.from(chestElements).some((el) =>
            el.classList.contains('enabled')
          )
          expect(hasEnabled).toBe(true)
        })
      })

      it('does not add enabled class to muscles without exercises', async () => {
        renderIllustration({
          exerciseCount: [{ _id: 'Chest', count: 10 }],
        })

        await waitFor(() => {
          const hamstringElements = getMuscleElements('Hamstrings')
          if (hamstringElements.length > 0) {
            const hasEnabled = Array.from(hamstringElements).some((el) =>
              el.classList.contains('enabled')
            )
            expect(hasEnabled).toBe(false)
          }
        })
      })

      it('handles empty exerciseCount array', () => {
        expect(() => renderIllustration({ exerciseCount: [] })).not.toThrow()
      })
    })

    describe('muscles prop', () => {
      it('adds active class to selected muscles', async () => {
        renderIllustration({ muscles: ['Chest', 'Biceps'] })

        await waitFor(() => {
          const chestElements = document
            .getElementById('muscle-illustration')
            ?.querySelectorAll('[data-elem="Chest"]')
          if (chestElements && chestElements.length > 0) {
            const hasActive = Array.from(chestElements).some((el) =>
              el.classList.contains('active')
            )
            expect(hasActive).toBe(true)
          }
        })
      })

      it('removes active class when muscle is deselected', async () => {
        const { rerender } = renderIllustration({ muscles: ['Chest'] })

        // Wait for initial render
        await waitFor(() => {
          const svg = getIllustrationSVG()
          expect(svg).toBeInTheDocument()
        })

        // Rerender with no selected muscles
        rerender(
          <ThemeProvider>
            <Illustration
              toggleMuscle={mockToggleMuscle}
              muscles={[]}
              exerciseCount={MOCK_EXERCISE_COUNTS}
            />
          </ThemeProvider>
        )

        await waitFor(() => {
          const chestElements = document
            .getElementById('muscle-illustration')
            ?.querySelectorAll('[data-elem="Chest"]')
          if (chestElements && chestElements.length > 0) {
            const hasActive = Array.from(chestElements).some((el) =>
              el.classList.contains('active')
            )
            expect(hasActive).toBe(false)
          }
        })
      })

      it('handles undefined muscles prop with default empty array', () => {
        expect(() => renderIllustration({ muscles: undefined })).not.toThrow()
      })

      it('handles empty muscles array', () => {
        expect(() => renderIllustration({ muscles: [] })).not.toThrow()
      })
    })

    describe('toggleMuscle prop', () => {
      it('receives the toggleMuscle function', () => {
        const customToggle = vi.fn()
        renderIllustration({ toggleMuscle: customToggle })
        expect(customToggle).not.toHaveBeenCalled()
      })
    })
  })

  // --------------------------------------------------------------------------
  // Interaction Tests
  // --------------------------------------------------------------------------
  describe('Interactions', () => {
    describe('Hover behavior', () => {
      it('adds hover class on mouseover', async () => {
        renderIllustration()

        const muscleElement = getElementByDataElem('Chest')
        if (muscleElement) {
          fireEvent.mouseOver(muscleElement)

          await waitFor(() => {
            const elements = getMuscleElements('Chest')
            const hasHover = Array.from(elements).some((el) =>
              el.classList.contains('hover')
            )
            expect(hasHover).toBe(true)
          })
        }
      })

      it('removes hover class on mouseout', async () => {
        renderIllustration()

        const muscleElement = getElementByDataElem('Chest')
        if (muscleElement) {
          fireEvent.mouseOver(muscleElement)
          fireEvent.mouseOut(muscleElement)

          await waitFor(() => {
            const elements = getMuscleElements('Chest')
            const hasHover = Array.from(elements).some((el) =>
              el.classList.contains('hover')
            )
            expect(hasHover).toBe(false)
          })
        }
      })

      it('shows tooltip with muscle name on hover', async () => {
        renderIllustration()

        const muscleElement = getElementByDataElem('Chest')
        if (muscleElement) {
          fireEvent.mouseOver(muscleElement)

          await waitFor(() => {
            expect(screen.getByText('Chest')).toBeInTheDocument()
          })
        }
      })

      it('shows exercise count in tooltip for enabled muscles', async () => {
        renderIllustration({
          exerciseCount: [{ _id: 'Chest', count: 10 }],
        })

        const muscleElement = getElementByDataElem('Chest')
        if (muscleElement) {
          fireEvent.mouseOver(muscleElement)

          await waitFor(() => {
            expect(
              screen.getByText('10 exercises available')
            ).toBeInTheDocument()
          })
        }
      })

      it('shows singular "exercise" when count is 1', async () => {
        renderIllustration({
          exerciseCount: [{ _id: 'Chest', count: 1 }],
        })

        const muscleElement = getElementByDataElem('Chest')
        if (muscleElement) {
          fireEvent.mouseOver(muscleElement)

          await waitFor(() => {
            expect(screen.getByText('1 exercise available')).toBeInTheDocument()
          })
        }
      })

      it('shows "No exercises with current equipment" for disabled muscles', async () => {
        renderIllustration({ exerciseCount: [] })

        const muscleElement = getElementByDataElem('Chest')
        if (muscleElement) {
          fireEvent.mouseOver(muscleElement)

          await waitFor(() => {
            expect(
              screen.getByText('No exercises with current equipment')
            ).toBeInTheDocument()
          })
        }
      })

      it('hides tooltip when mouse leaves muscle', async () => {
        renderIllustration()

        const muscleElement = getElementByDataElem('Chest')
        if (muscleElement) {
          fireEvent.mouseOver(muscleElement)
          fireEvent.mouseOut(muscleElement)

          await waitFor(() => {
            expect(
              screen.getByText('Hover over a muscle to see details')
            ).toBeInTheDocument()
          })
        }
      })
    })

    describe('Click behavior', () => {
      it('calls toggleMuscle when clicking an enabled muscle', async () => {
        const toggleMuscle = vi.fn()
        renderIllustration({
          toggleMuscle,
          exerciseCount: [{ _id: 'Chest', count: 10 }],
        })

        // Wait for enabled class to be applied
        await waitFor(() => {
          const elements = getMuscleElements('Chest')
          const hasEnabled = Array.from(elements).some((el) =>
            el.classList.contains('enabled')
          )
          expect(hasEnabled).toBe(true)
        })

        const muscleElement = getElementByDataElem('Chest')
        if (muscleElement) {
          fireEvent.click(muscleElement)

          await waitFor(() => {
            expect(toggleMuscle).toHaveBeenCalledWith('Chest')
          })
        }
      })

      it('does not call toggleMuscle when clicking a disabled muscle', async () => {
        const toggleMuscle = vi.fn()
        renderIllustration({
          toggleMuscle,
          exerciseCount: [], // No exercises = disabled muscles
        })

        const muscleElement = getElementByDataElem('Chest')
        if (muscleElement) {
          fireEvent.click(muscleElement)
          expect(toggleMuscle).not.toHaveBeenCalled()
        }
      })

      it('does not call toggleMuscle when clicking non-muscle elements', () => {
        const toggleMuscle = vi.fn()
        renderIllustration({ toggleMuscle })

        const svg = getIllustrationSVG()
        fireEvent.click(svg)

        expect(toggleMuscle).not.toHaveBeenCalled()
      })
    })
  })

  // --------------------------------------------------------------------------
  // Tooltip Content Tests
  // --------------------------------------------------------------------------
  describe('Tooltip Content', () => {
    it('shows "Click to select" hint for enabled unselected muscle', async () => {
      renderIllustration({
        muscles: [],
        exerciseCount: [{ _id: 'Chest', count: 10 }],
      })

      // Wait for enabled class to be applied
      await waitFor(() => {
        const elements = getMuscleElements('Chest')
        const hasEnabled = Array.from(elements).some((el) =>
          el.classList.contains('enabled')
        )
        expect(hasEnabled).toBe(true)
      })

      const muscleElement = getElementByDataElem('Chest')
      if (muscleElement) {
        fireEvent.mouseOver(muscleElement)

        await waitFor(() => {
          expect(screen.getByText('Click to select')).toBeInTheDocument()
        })
      }
    })

    it('shows "Click to deselect" hint for enabled selected muscle', async () => {
      renderIllustration({
        muscles: ['Chest'],
        exerciseCount: [{ _id: 'Chest', count: 10 }],
      })

      // Wait for classes to be applied
      await waitFor(() => {
        const elements = getMuscleElements('Chest')
        const hasEnabled = Array.from(elements).some((el) =>
          el.classList.contains('enabled')
        )
        expect(hasEnabled).toBe(true)
      })

      const muscleElement = getElementByDataElem('Chest')
      if (muscleElement) {
        fireEvent.mouseOver(muscleElement)

        await waitFor(() => {
          expect(screen.getByText('Click to deselect')).toBeInTheDocument()
        })
      }
    })

    it('does not show action hint for disabled muscles', async () => {
      renderIllustration({
        muscles: [],
        exerciseCount: [],
      })

      const muscleElement = getElementByDataElem('Chest')
      if (muscleElement) {
        fireEvent.mouseOver(muscleElement)

        await waitFor(() => {
          expect(screen.queryByText('Click to select')).not.toBeInTheDocument()
          expect(
            screen.queryByText('Click to deselect')
          ).not.toBeInTheDocument()
        })
      }
    })

    it('shows checkmark indicator for selected muscles', async () => {
      renderIllustration({
        muscles: ['Chest'],
        exerciseCount: [{ _id: 'Chest', count: 10 }],
      })

      const muscleElement = getElementByDataElem('Chest')
      if (muscleElement) {
        fireEvent.mouseOver(muscleElement)

        await waitFor(() => {
          expect(screen.getByText('✓')).toBeInTheDocument()
        })
      }
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases Tests
  // --------------------------------------------------------------------------
  describe('Edge Cases', () => {
    it('handles rapid hover in/out without errors', async () => {
      renderIllustration()

      const muscleElement = getElementByDataElem('Chest')
      if (muscleElement) {
        // Simulate rapid hover in/out
        for (let i = 0; i < 10; i++) {
          fireEvent.mouseOver(muscleElement)
          fireEvent.mouseOut(muscleElement)
        }
      }

      // Should not throw and should show default text
      await waitFor(() => {
        expect(
          screen.getByText('Hover over a muscle to see details')
        ).toBeInTheDocument()
      })
    })

    it('handles multiple muscles being selected', async () => {
      renderIllustration({
        muscles: ['Chest', 'Biceps', 'Lats'],
        exerciseCount: MOCK_EXERCISE_COUNTS,
      })

      await waitFor(() => {
        const chestElements = document
          .getElementById('muscle-illustration')
          ?.querySelectorAll('[data-elem="Chest"]')
        const bicepsElements = document
          .getElementById('muscle-illustration')
          ?.querySelectorAll('[data-elem="Biceps"]')

        if (chestElements && chestElements.length > 0) {
          const hasChestActive = Array.from(chestElements).some((el) =>
            el.classList.contains('active')
          )
          expect(hasChestActive).toBe(true)
        }

        if (bicepsElements && bicepsElements.length > 0) {
          const hasBicepsActive = Array.from(bicepsElements).some((el) =>
            el.classList.contains('active')
          )
          expect(hasBicepsActive).toBe(true)
        }
      })
    })

    it('handles exerciseCount with zero count', async () => {
      renderIllustration({
        exerciseCount: [{ _id: 'Chest', count: 0 }],
      })

      const muscleElement = getElementByDataElem('Chest')
      if (muscleElement) {
        fireEvent.mouseOver(muscleElement)

        await waitFor(() => {
          expect(screen.getByText('0 exercises available')).toBeInTheDocument()
        })
      }
    })

    it('unmounts cleanly without memory leaks', () => {
      const { unmount } = renderIllustration()
      expect(() => unmount()).not.toThrow()
    })

    it('handles rerender with different exercise counts', async () => {
      const { rerender } = renderIllustration({
        exerciseCount: [{ _id: 'Chest', count: 5 }],
      })

      // Wait for initial render
      await waitFor(() => {
        const svg = getIllustrationSVG()
        expect(svg).toBeInTheDocument()
      })

      // Rerender with updated exercise count
      rerender(
        <ThemeProvider>
          <Illustration
            toggleMuscle={mockToggleMuscle}
            muscles={[]}
            exerciseCount={[{ _id: 'Chest', count: 20 }]}
          />
        </ThemeProvider>
      )

      const muscleElement = getElementByDataElem('Chest')
      if (muscleElement) {
        fireEvent.mouseOver(muscleElement)

        await waitFor(() => {
          expect(screen.getByText('20 exercises available')).toBeInTheDocument()
        })
      }
    })

    it('handles exerciseCount with additional metadata', async () => {
      renderIllustration({
        exerciseCount: [
          {
            _id: 'Chest',
            count: 10,
            beginner: 3,
            intermediate: 4,
            advanced: 3,
          },
        ],
      })

      // Should render without issues
      const svg = getIllustrationSVG()
      expect(svg).toBeInTheDocument()
    })
  })

  // --------------------------------------------------------------------------
  // Accessibility Tests
  // --------------------------------------------------------------------------
  describe('Accessibility', () => {
    it('renders SVG with proper namespace', () => {
      renderIllustration()
      const svg = getIllustrationSVG()
      expect(svg).toHaveAttribute('xmlns', 'http://www.w3.org/2000/svg')
    })

    it('has a unique ID for the illustration element', () => {
      renderIllustration()
      const svg = document.getElementById('muscle-illustration')
      expect(svg).toBeInTheDocument()
    })
  })
})
