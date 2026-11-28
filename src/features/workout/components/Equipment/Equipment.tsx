import type { KeyboardEvent, ReactElement } from 'react'
import { useTheme } from '@/contexts/ThemeContext'
import { Box, Image, Text, SimpleGrid } from '@/components/ui'
import { IconCheck } from '@tabler/icons-react'
import styles from './Equipment.module.css'

// ============================================================================
// Constants
// ============================================================================

/** Available equipment options with their display captions, IDs, and descriptions */
const EQUIPMENT_OPTIONS: EquipmentOption[] = [
  { caption: 'Bodyweight', id: 'none', description: 'No equipment needed' },
  { caption: 'Dumbbell', id: 'dumbbell', description: 'Free weights' },
  { caption: 'Barbell', id: 'barbell', description: 'Olympic bar' },
  { caption: 'Kettlebell', id: 'kettlebell', description: 'Cast iron bell' },
  { caption: 'Band', id: 'band', description: 'Resistance bands' },
  { caption: 'Plate', id: 'plate', description: 'Weight plates' },
  { caption: 'Pull-up bar', id: 'pull-up-bar', description: 'Overhead bar' },
  { caption: 'Bench', id: 'bench', description: 'Workout bench' },
] as const

// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Equipment identifier type representing valid equipment IDs
 * Examples: 'none', 'dumbbell', 'barbell', 'kettlebell', 'band', 'plate', 'pull-up-bar', 'bench'
 */
export type EquipmentId =
  | 'none'
  | 'dumbbell'
  | 'barbell'
  | 'kettlebell'
  | 'band'
  | 'plate'
  | 'pull-up-bar'
  | 'bench'

/** Type for the update equipment callback function */
export type UpdateEquipmentFunction = (equipment: EquipmentId[]) => void

/** Equipment option configuration */
export interface EquipmentOption {
  /** Display caption for the equipment */
  caption: string
  /** Unique identifier for the equipment */
  id: EquipmentId
  /** Short description of the equipment */
  description?: string
}

/** Props for the Equipment card component */
export interface EquipmentProps {
  /** Display caption for the equipment */
  caption: string
  /** Unique identifier for the equipment */
  id: EquipmentId
  /** Short description of the equipment */
  description?: string
  /** Array of currently selected equipment IDs */
  equipment: EquipmentId[]
  /** Callback function to update the selected equipment */
  updateEquipment: UpdateEquipmentFunction
}

/** Props for the BaseConfigure component */
export interface BaseConfigureProps {
  /** Array of currently selected equipment IDs */
  equipment: EquipmentId[]
  /** Callback function to update the selected equipment */
  updateEquipment: UpdateEquipmentFunction
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Gets the border color based on selection state and theme
 * @param isSelected - Whether the equipment is selected
 * @param isDark - Whether dark mode is active
 * @returns CSS color string
 */
const getBorderColor = (isSelected: boolean, isDark: boolean): string => {
  if (isSelected) {
    return '#3b82f6' // blue-500
  }
  return isDark ? '#4b5563' : '#d1d5db' // gray-600 : gray-300
}

/**
 * Gets the background color/gradient based on selection state and theme
 * @param isSelected - Whether the equipment is selected
 * @param isDark - Whether dark mode is active
 * @returns CSS background string
 */
const getBackground = (isSelected: boolean, isDark: boolean): string => {
  if (isSelected) {
    return isDark
      ? 'linear-gradient(135deg, rgba(30, 58, 138, 0.4) 0%, rgba(30, 64, 175, 0.25) 100%)'
      : 'linear-gradient(135deg, rgba(219, 234, 254, 1) 0%, rgba(191, 219, 254, 0.7) 100%)'
  }
  return isDark
    ? 'linear-gradient(135deg, rgba(55, 65, 81, 0.6) 0%, rgba(75, 85, 99, 0.4) 100%)'
    : 'linear-gradient(135deg, rgba(249, 250, 251, 0.8) 0%, rgba(243, 244, 246, 0.5) 100%)'
}

/**
 * Gets the box shadow based on selection state and theme
 * @param isSelected - Whether the equipment is selected
 * @param isDark - Whether dark mode is active
 * @returns CSS box-shadow string
 */
const getBoxShadow = (isSelected: boolean, isDark: boolean): string => {
  if (isSelected) {
    return isDark
      ? '0 4px 20px rgba(29, 78, 216, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
      : '0 4px 20px rgba(59, 130, 246, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
  }
  return isDark
    ? '0 2px 8px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.03)'
    : '0 2px 8px rgba(0, 0, 0, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
}

// ============================================================================
// Components
// ============================================================================

/**
 * Equipment component displays a selectable equipment card
 * with an image, caption, description, and selection indicator.
 *
 * @param props - Component props
 * @returns React element displaying an equipment card
 */
const Equipment = ({
  caption,
  id,
  description,
  equipment,
  updateEquipment,
}: EquipmentProps): ReactElement => {
  const { colorScheme } = useTheme()
  const isDark: boolean = colorScheme === 'dark'
  const isSelected: boolean = equipment.includes(id)

  /**
   * Toggles the equipment selection state
   * @param equipmentList - Current equipment list
   * @param equipmentId - Equipment ID to toggle
   * @returns Updated equipment list
   */
  const toggleEquipment = (
    equipmentList: EquipmentId[],
    equipmentId: EquipmentId
  ): EquipmentId[] => {
    return equipmentList.includes(equipmentId)
      ? equipmentList.filter((e: EquipmentId): boolean => e !== equipmentId)
      : [...equipmentList, equipmentId]
  }

  /**
   * Handles card click to toggle selection
   */
  const handleCardClick = (): void => {
    updateEquipment(toggleEquipment(equipment, id))
  }

  /**
   * Keyboard support: Enter / Space toggle the card like a native button
   */
  const handleCardKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleCardClick()
    }
  }

  const borderColor: string = getBorderColor(isSelected, isDark)
  const background: string = getBackground(isSelected, isDark)
  const boxShadow: string = getBoxShadow(isSelected, isDark)

  const cardClassName = `${styles['equipment-card']} ${isDark ? styles.dark : styles.light}`

  return (
    <Box
      role='button'
      tabIndex={0}
      aria-pressed={isSelected}
      aria-label={caption}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className={cardClassName}
      sx={(theme) => ({
        position: 'relative',
        height: 160,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 16, // Mantine lg radius
        border: `2px solid ${borderColor}`,
        background,
        boxShadow,
        cursor: 'pointer',
        overflow: 'hidden',
        padding: theme.spacing.md,
      })}
    >
      {/* Selection indicator - checkmark badge */}
      <Box
        className={`${styles['checkmark-badge']} ${isSelected ? styles.selected : styles.unselected}`}
        sx={(theme) => ({
          position: 'absolute',
          top: 10,
          right: 10,
          width: 24,
          height: 24,
          borderRadius: '50%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          background: isSelected
            ? `linear-gradient(135deg, ${theme.colors.blue[5]} 0%, ${theme.colors.blue[6]} 100%)`
            : isDark
              ? 'rgba(55, 58, 64, 0.6)' // dark[5] with opacity
              : 'rgba(222, 226, 230, 0.8)', // gray[3] with opacity
          border: isSelected
            ? 'none'
            : `1px solid ${isDark ? '#373a40' : '#ced4da'}`, // dark[4] : gray[4]
          transform: isSelected ? 'scale(1)' : 'scale(0.9)',
          opacity: isSelected ? 1 : 0.6,
          boxShadow: isSelected
            ? `0 2px 8px rgba(51, 154, 240, 0.4)` // blue[5] with opacity
            : 'none',
        })}
      >
        <IconCheck
          size={14}
          stroke={2.5}
          color={isSelected ? '#fff' : isDark ? '#e9ecef' : '#adb5bd'} // dark[2] : gray[5]
          style={{
            transition: 'all 300ms ease',
            opacity: isSelected ? 1 : 0.4,
          }}
        />
      </Box>

      {/* Equipment image with hover effect */}
      <Box className={styles['equipment-image']}>
        <Image
          width={80}
          height={70}
          fit='contain'
          src={`/equipment/${id}.png`}
          alt={`${caption} Illustration`}
          style={{
            filter: isSelected
              ? 'none'
              : isDark
                ? 'brightness(0.85) saturate(0.9)'
                : 'brightness(0.95) saturate(0.95)',
            transition: 'filter 300ms ease',
          }}
        />
      </Box>

      {/* Caption and description */}
      <Box
        sx={(theme) => ({ textAlign: 'center', marginTop: theme.spacing.xs })}
      >
        <Text
          size='sm'
          weight={600}
          sx={(theme) => ({
            color: isSelected
              ? isDark
                ? theme.colors.blue[3]
                : theme.colors.blue[7]
              : isDark
                ? theme.colors.gray[3]
                : theme.colors.gray[7],
            transition: 'color 200ms ease',
            lineHeight: 1.3,
            textAlign: 'center',
          })}
        >
          {caption}
        </Text>
        {description && (
          <Text
            size='xs'
            sx={(theme) => ({
              color: isDark ? '#e9ecef' : theme.colors.gray[5], // dark[2] : gray[5]
              marginTop: 2,
              opacity: 0.85,
              textAlign: 'center',
            })}
          >
            {description}
          </Text>
        )}
      </Box>
    </Box>
  )
}

/**
 * BaseConfigure component displays a grid of selectable equipment options
 * allowing users to select the equipment they have available.
 *
 * @param props - Component props containing equipment state and updater
 * @returns React element displaying the equipment selection grid
 *
 * @example
 * ```tsx
 * const [equipment, setEquipment] = useState<EquipmentId[]>(['dumbbell']);
 * <BaseConfigure
 *   equipment={equipment}
 *   updateEquipment={setEquipment}
 * />
 * ```
 */
const BaseConfigure = ({
  equipment,
  updateEquipment,
}: BaseConfigureProps): ReactElement => {
  const { colorScheme } = useTheme()
  const isDark = colorScheme === 'dark'
  const selectedCount = equipment.length

  return (
    <Box sx={{ padding: '8px 0' }}>
      {/* Header section with instruction and selection count */}
      <Box sx={{ textAlign: 'center', marginBottom: 20 }}>
        <Text
          size='sm'
          sx={(theme) => ({
            color: isDark ? theme.colors.gray[4] : theme.colors.gray[6],
            fontStyle: 'italic',
            textAlign: 'center',
          })}
        >
          Select the equipment you have available
        </Text>
        {selectedCount > 0 && (
          <Text
            size='xs'
            sx={(theme) => ({
              color: isDark ? theme.colors.blue[4] : theme.colors.blue[6],
              marginTop: 6,
              fontWeight: 500,
              textAlign: 'center',
            })}
          >
            {selectedCount} item{selectedCount !== 1 ? 's' : ''} selected
          </Text>
        )}
      </Box>

      {/* Equipment grid */}
      <SimpleGrid
        cols={4}
        spacing='md'
        className='md:grid-cols-4 sm:grid-cols-2'
      >
        {EQUIPMENT_OPTIONS.map(
          (option: EquipmentOption): ReactElement => (
            <Equipment
              key={option.id}
              caption={option.caption}
              id={option.id}
              description={option.description}
              equipment={equipment}
              updateEquipment={updateEquipment}
            />
          )
        )}
      </SimpleGrid>
    </Box>
  )
}

export default BaseConfigure
