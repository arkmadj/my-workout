import type { ReactElement } from 'react'
import { useTheme } from '@/contexts/ThemeContext'
import { Box, Text, Badge, Group, Stack } from '@/components/ui'
import { IconClock } from '@tabler/icons-react'
import {
  WORKOUT_TEMPLATES,
  type WorkoutTemplate,
} from '@/features/workout/constants/workoutTemplates'
import styles from './WorkoutTemplates.module.css'

// ============================================================================
// Type Definitions
// ============================================================================

export interface WorkoutTemplatesProps {
  /** Callback when a template is selected */
  onTemplateSelect: (template: WorkoutTemplate) => void
  /** User's available equipment */
  userEquipment?: string[]
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Checks if user has the required equipment for a template
 */
const hasRequiredEquipment = (
  templateEquipment: string[],
  userEquipment: string[] = []
): boolean => {
  // If template only requires 'none' (bodyweight), always available
  if (templateEquipment.length === 1 && templateEquipment[0] === 'none') {
    return true
  }

  // Check if user has all required equipment
  return templateEquipment.every((eq) => userEquipment.includes(eq))
}

/**
 * Gets difficulty badge color
 */
const getDifficultyColor = (
  difficulty: string[]
): 'red' | 'green' | 'blue' | 'gray' | 'pink' | 'purple' | 'yellow' => {
  if (difficulty.includes('Advanced')) return 'red'
  if (difficulty.includes('Intermediate')) return 'yellow'
  return 'green'
}

// ============================================================================
// Template Card Component
// ============================================================================

interface TemplateCardProps {
  template: WorkoutTemplate
  onClick: () => void
  isAvailable: boolean
}

const TemplateCard = ({
  template,
  onClick,
  isAvailable,
}: TemplateCardProps): ReactElement => {
  const { colorScheme } = useTheme()
  const isDark = colorScheme === 'dark'

  // Base classes for the card with smooth transitions
  const baseClasses = [
    'relative h-[180px] flex flex-col justify-between',
    'rounded-lg border-2 p-4',
  ]

  // Conditional classes based on availability and theme
  const conditionalClasses = isAvailable
    ? [
        // Available card styles
        isDark ? 'bg-gray-700 border-gray-700' : 'bg-white border-gray-300',
        'cursor-pointer',
        // Hover effects - background color transitions
        isDark ? 'hover:bg-gray-600' : 'hover:bg-gray-50',
      ]
    : [
        // Unavailable card styles
        isDark ? 'bg-gray-700 border-gray-800' : 'bg-white border-gray-200',
        'cursor-not-allowed opacity-60',
      ]

  // Add CSS module animation class for available cards
  const animationClass = isAvailable
    ? `${styles['template-card']} ${isDark ? styles.dark : styles.light}`
    : ''

  const className = [...baseClasses, ...conditionalClasses, animationClass]
    .filter(Boolean)
    .join(' ')

  return (
    <div onClick={isAvailable ? onClick : undefined} className={className}>
      <Stack spacing='xs'>
        {/* Icon and Title */}
        <Group spacing='xs' noWrap>
          <Text size='xl'>{template.icon}</Text>
          <Text weight={600} size='sm' lineClamp={1}>
            {template.name}
          </Text>
        </Group>

        {/* Description */}
        <Text size='xs' color='dimmed' lineClamp={2}>
          {template.description}
        </Text>
      </Stack>

      {/* Badges and Duration */}
      <Stack spacing='xs'>
        <Group spacing='xs'>
          <Badge
            size='xs'
            color={getDifficultyColor(template.difficulty)}
            variant='light'
          >
            {template.difficulty[0]}
          </Badge>
          {template.duration && (
            <Badge
              size='xs'
              color='gray'
              variant='outline'
              leftSection={<IconClock size={10} />}
            >
              {template.duration}min
            </Badge>
          )}
        </Group>
        {!isAvailable && (
          <Text size='xs' color='red' weight={500}>
            Missing equipment
          </Text>
        )}
      </Stack>
    </div>
  )
}

// ============================================================================
// Main Component
// ============================================================================

const WorkoutTemplates = ({
  onTemplateSelect,
  userEquipment = [],
}: WorkoutTemplatesProps): ReactElement => {
  return (
    <Box mb='xl'>
      <Text size='lg' weight={600} mb='md'>
        Quick Start Templates
      </Text>
      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
        {WORKOUT_TEMPLATES.map((template) => {
          const isAvailable = hasRequiredEquipment(
            template.equipment,
            userEquipment
          )
          return (
            <TemplateCard
              key={template.id}
              template={template}
              onClick={() => onTemplateSelect(template)}
              isAvailable={isAvailable}
            />
          )
        })}
      </div>
    </Box>
  )
}

export default WorkoutTemplates
