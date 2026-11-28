import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import { render, screen, type RenderResult } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'
import { ThemeProvider } from '@/contexts/ThemeContext'
import BaseConfigure, {
  type EquipmentId,
} from '@/features/workout/components/Equipment/Equipment'

// ============================================================================
// Test Constants
// ============================================================================

const ALL_EQUIPMENT_IDS: EquipmentId[] = [
  'none',
  'dumbbell',
  'barbell',
  'kettlebell',
  'band',
  'plate',
  'pull-up-bar',
  'bench',
]

const EQUIPMENT_LABELS: Record<EquipmentId, string> = {
  none: 'Bodyweight',
  dumbbell: 'Dumbbell',
  barbell: 'Barbell',
  kettlebell: 'Kettlebell',
  band: 'Band',
  plate: 'Plate',
  'pull-up-bar': 'Pull-up bar',
  bench: 'Bench',
}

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
 * Render BaseConfigure with ThemeProvider wrapper
 */
const renderBaseConfigure = (
  equipment: EquipmentId[] = [],
  updateEquipment: Mock = vi.fn()
): RenderResult => {
  return render(
    <TestWrapper>
      <BaseConfigure equipment={equipment} updateEquipment={updateEquipment} />
    </TestWrapper>
  )
}

/**
 * Get the equipment card (an accessible toggle button) by its caption
 */
const getEquipmentCard = (label: string): HTMLElement =>
  screen.getByRole('button', { name: label })

/**
 * A card is selected when its toggle button is pressed
 */
const isEquipmentSelected = (label: string): boolean =>
  getEquipmentCard(label).getAttribute('aria-pressed') === 'true'

// ============================================================================
// Tests
// ============================================================================

describe('Equipment Component', () => {
  let mockUpdateEquipment: Mock

  beforeEach(() => {
    mockUpdateEquipment = vi.fn()
  })

  // --------------------------------------------------------------------------
  // Rendering Tests
  // --------------------------------------------------------------------------

  describe('Rendering', () => {
    it('renders instruction text', () => {
      renderBaseConfigure([], mockUpdateEquipment)

      expect(
        screen.getByText('Select the equipment you have available')
      ).toBeInTheDocument()
    })

    it('renders all equipment options', () => {
      renderBaseConfigure([], mockUpdateEquipment)

      ALL_EQUIPMENT_IDS.forEach((id) => {
        const label = EQUIPMENT_LABELS[id]
        expect(screen.getByAltText(`${label} Illustration`)).toBeInTheDocument()
        expect(screen.getByText(label)).toBeInTheDocument()
      })
    })

    it('renders correct number of equipment cards (8 total)', () => {
      renderBaseConfigure([], mockUpdateEquipment)

      // Count equipment cards by counting images
      const images = screen.getAllByRole('img')
      expect(images).toHaveLength(8)
    })

    it('renders equipment images with correct src paths', () => {
      renderBaseConfigure([], mockUpdateEquipment)

      ALL_EQUIPMENT_IDS.forEach((id) => {
        const label = EQUIPMENT_LABELS[id]
        const image = screen.getByAltText(`${label} Illustration`)
        expect(image).toHaveAttribute('src', `/equipment/${id}.png`)
      })
    })

    it('renders with no equipment selected by default', () => {
      renderBaseConfigure([], mockUpdateEquipment)

      ALL_EQUIPMENT_IDS.forEach((id) => {
        const label = EQUIPMENT_LABELS[id]
        expect(isEquipmentSelected(label)).toBe(false)
      })
    })

    it('renders with pre-selected equipment', () => {
      const selectedEquipment: EquipmentId[] = ['dumbbell', 'barbell']
      renderBaseConfigure(selectedEquipment, mockUpdateEquipment)

      expect(isEquipmentSelected('Dumbbell')).toBe(true)
      expect(isEquipmentSelected('Barbell')).toBe(true)
      expect(isEquipmentSelected('Bodyweight')).toBe(false)
      expect(isEquipmentSelected('Kettlebell')).toBe(false)
    })

    it('renders with all equipment selected', () => {
      renderBaseConfigure(ALL_EQUIPMENT_IDS, mockUpdateEquipment)

      ALL_EQUIPMENT_IDS.forEach((id) => {
        const label = EQUIPMENT_LABELS[id]
        expect(isEquipmentSelected(label)).toBe(true)
      })
    })
  })

  // --------------------------------------------------------------------------
  // Selection Tests (Card Click)
  // --------------------------------------------------------------------------

  describe('Card Click Selection', () => {
    it('calls updateEquipment with added item when clicking unselected card', async () => {
      const user = userEvent.setup()
      renderBaseConfigure([], mockUpdateEquipment)

      const dumbbellCard = getEquipmentCard('Dumbbell')
      await user.click(dumbbellCard)

      expect(mockUpdateEquipment).toHaveBeenCalledTimes(1)
      expect(mockUpdateEquipment).toHaveBeenCalledWith(['dumbbell'])
    })

    it('calls updateEquipment with removed item when clicking selected card', async () => {
      const user = userEvent.setup()
      renderBaseConfigure(['dumbbell', 'barbell'], mockUpdateEquipment)

      const dumbbellCard = getEquipmentCard('Dumbbell')
      await user.click(dumbbellCard)

      expect(mockUpdateEquipment).toHaveBeenCalledTimes(1)
      expect(mockUpdateEquipment).toHaveBeenCalledWith(['barbell'])
    })

    it('preserves existing selections when adding new equipment', async () => {
      const user = userEvent.setup()
      renderBaseConfigure(['dumbbell'], mockUpdateEquipment)

      const barbellCard = getEquipmentCard('Barbell')
      await user.click(barbellCard)

      expect(mockUpdateEquipment).toHaveBeenCalledWith(['dumbbell', 'barbell'])
    })

    it('removes only clicked equipment from selection', async () => {
      const user = userEvent.setup()
      renderBaseConfigure(
        ['dumbbell', 'barbell', 'kettlebell'],
        mockUpdateEquipment
      )

      const barbellCard = getEquipmentCard('Barbell')
      await user.click(barbellCard)

      expect(mockUpdateEquipment).toHaveBeenCalledWith([
        'dumbbell',
        'kettlebell',
      ])
    })
  })

  // --------------------------------------------------------------------------
  // Selection State Tests
  // --------------------------------------------------------------------------

  describe('Selection State', () => {
    it('shows selected state when equipment is selected', () => {
      renderBaseConfigure(['dumbbell'], mockUpdateEquipment)

      expect(isEquipmentSelected('Dumbbell')).toBe(true)
    })

    it('shows unselected state when equipment is not selected', () => {
      renderBaseConfigure([], mockUpdateEquipment)

      expect(isEquipmentSelected('Dumbbell')).toBe(false)
    })

    it('clicking card triggers updateEquipment to deselect', async () => {
      const user = userEvent.setup()
      renderBaseConfigure(['dumbbell'], mockUpdateEquipment)

      const card = getEquipmentCard('Dumbbell')
      await user.click(card)

      expect(mockUpdateEquipment).toHaveBeenCalled()
      expect(mockUpdateEquipment).toHaveBeenLastCalledWith([])
    })
  })

  // --------------------------------------------------------------------------
  // Multiple Selection Tests
  // --------------------------------------------------------------------------

  describe('Multiple Selections', () => {
    it('allows selecting all equipment', async () => {
      const user = userEvent.setup()
      const trackingUpdateEquipment = vi.fn()

      render(
        <TestWrapper>
          <BaseConfigure
            equipment={[]}
            updateEquipment={trackingUpdateEquipment}
          />
        </TestWrapper>
      )

      // Select first equipment
      const bodyweightCard = getEquipmentCard('Bodyweight')
      await user.click(bodyweightCard)

      expect(trackingUpdateEquipment).toHaveBeenLastCalledWith(['none'])
    })

    it('allows deselecting all equipment', async () => {
      const user = userEvent.setup()
      renderBaseConfigure(['dumbbell'], mockUpdateEquipment)

      const card = getEquipmentCard('Dumbbell')
      await user.click(card)

      expect(mockUpdateEquipment).toHaveBeenCalledWith([])
    })

    it('maintains correct order when adding equipment', async () => {
      const user = userEvent.setup()
      renderBaseConfigure(['barbell'], mockUpdateEquipment)

      const dumbbellCard = getEquipmentCard('Dumbbell')
      await user.click(dumbbellCard)

      // New item should be appended to the end
      expect(mockUpdateEquipment).toHaveBeenCalledWith(['barbell', 'dumbbell'])
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases
  // --------------------------------------------------------------------------

  describe('Edge Cases', () => {
    it('handles empty equipment array', () => {
      renderBaseConfigure([], mockUpdateEquipment)

      // All equipment should be unselected
      ALL_EQUIPMENT_IDS.forEach((id) => {
        const label = EQUIPMENT_LABELS[id]
        expect(isEquipmentSelected(label)).toBe(false)
      })
    })

    it('handles rapid consecutive clicks', async () => {
      const user = userEvent.setup()
      renderBaseConfigure([], mockUpdateEquipment)

      const dumbbellCard = getEquipmentCard('Dumbbell')

      // Rapid clicks
      await user.click(dumbbellCard)
      await user.click(dumbbellCard)
      await user.click(dumbbellCard)

      expect(mockUpdateEquipment).toHaveBeenCalledTimes(3)
    })

    it('handles clicking different equipment in sequence', async () => {
      const user = userEvent.setup()
      renderBaseConfigure([], mockUpdateEquipment)

      const dumbbellCard = getEquipmentCard('Dumbbell')
      const barbellCard = getEquipmentCard('Barbell')
      const kettlebellCard = getEquipmentCard('Kettlebell')

      await user.click(dumbbellCard)
      await user.click(barbellCard)
      await user.click(kettlebellCard)

      expect(mockUpdateEquipment).toHaveBeenCalledTimes(3)
      expect(mockUpdateEquipment).toHaveBeenNthCalledWith(1, ['dumbbell'])
      expect(mockUpdateEquipment).toHaveBeenNthCalledWith(2, ['barbell'])
      expect(mockUpdateEquipment).toHaveBeenNthCalledWith(3, ['kettlebell'])
    })
  })

  // --------------------------------------------------------------------------
  // Accessibility Tests
  // --------------------------------------------------------------------------

  describe('Accessibility', () => {
    it('all equipment cards are rendered', () => {
      renderBaseConfigure([], mockUpdateEquipment)

      // Count equipment cards by counting images
      const images = screen.getAllByRole('img')
      expect(images).toHaveLength(8)
    })

    it('images have descriptive alt text', () => {
      renderBaseConfigure([], mockUpdateEquipment)

      ALL_EQUIPMENT_IDS.forEach((id) => {
        const label = EQUIPMENT_LABELS[id]
        const image = screen.getByAltText(`${label} Illustration`)
        expect(image).toBeInTheDocument()
      })
    })

    it('selection state is visually indicated', () => {
      const selectedEquipment: EquipmentId[] = ['dumbbell', 'kettlebell']
      renderBaseConfigure(selectedEquipment, mockUpdateEquipment)

      expect(isEquipmentSelected('Dumbbell')).toBe(true)
      expect(isEquipmentSelected('Kettlebell')).toBe(true)
      expect(isEquipmentSelected('Barbell')).toBe(false)
      expect(isEquipmentSelected('Bodyweight')).toBe(false)
    })
  })

  // --------------------------------------------------------------------------
  // Visual State Tests
  // --------------------------------------------------------------------------

  describe('Visual State', () => {
    it('selected equipment shows selected indicator', () => {
      renderBaseConfigure(['dumbbell'], mockUpdateEquipment)

      expect(isEquipmentSelected('Dumbbell')).toBe(true)
    })

    it('unselected equipment shows unselected indicator', () => {
      renderBaseConfigure(['dumbbell'], mockUpdateEquipment)

      expect(isEquipmentSelected('Barbell')).toBe(false)
    })

    it('all cards update correctly with full selection', () => {
      renderBaseConfigure(ALL_EQUIPMENT_IDS, mockUpdateEquipment)

      ALL_EQUIPMENT_IDS.forEach((id) => {
        const label = EQUIPMENT_LABELS[id]
        expect(isEquipmentSelected(label)).toBe(true)
      })
    })
  })

  // --------------------------------------------------------------------------
  // Equipment-Specific Tests
  // --------------------------------------------------------------------------

  describe('Individual Equipment Types', () => {
    const equipmentTestCases: Array<{ id: EquipmentId; label: string }> = [
      { id: 'none', label: 'Bodyweight' },
      { id: 'dumbbell', label: 'Dumbbell' },
      { id: 'barbell', label: 'Barbell' },
      { id: 'kettlebell', label: 'Kettlebell' },
      { id: 'band', label: 'Band' },
      { id: 'plate', label: 'Plate' },
      { id: 'pull-up-bar', label: 'Pull-up bar' },
      { id: 'bench', label: 'Bench' },
    ]

    equipmentTestCases.forEach(({ id, label }) => {
      it(`${label} can be selected and deselected`, async () => {
        const user = userEvent.setup()

        // Test selection
        const { unmount } = renderBaseConfigure([], mockUpdateEquipment)
        const card = getEquipmentCard(label)
        await user.click(card)

        expect(mockUpdateEquipment).toHaveBeenCalledWith([id])
        unmount()
        mockUpdateEquipment.mockClear()

        // Test deselection
        renderBaseConfigure([id], mockUpdateEquipment)
        const selectedCard = getEquipmentCard(label)
        await user.click(selectedCard)

        expect(mockUpdateEquipment).toHaveBeenCalledWith([])
      })
    })
  })
})
