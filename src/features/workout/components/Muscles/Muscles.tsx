import {
  useState,
  type ReactElement,
  type Dispatch,
  type SetStateAction,
} from 'react'
import { useTheme } from '@/contexts/ThemeContext'
import { theme } from '@/utils/theme'
import {
  Badge,
  Box,
  Group,
  Text,
  Paper,
  Stack,
  Tooltip,
  TextInput,
  SimpleGrid,
  ActionIcon,
} from '@/components/ui'
import {
  IconX,
  IconTargetArrow,
  IconInfoCircle,
  IconSearch,
  IconPlus,
  IconCheck,
} from '@tabler/icons-react'
import { useMusclesQuery } from '@/lib/queries'
import Illustration from '@/features/workout/components/Muscles/Illustration.tsx'
import FullscreenLoader from '@/components/feedback/FullscreenLoader/index.tsx'
import { muscleToColor } from '@/features/workout/components/Exercises/utils'

// ============================================================================
// Constants
// ============================================================================

/** Muscle group icons for visual enhancement */
const MUSCLE_ICONS: Record<string, string> = {
  Chest: '🫁',
  Biceps: '💪',
  Triceps: '💪',
  Shoulders: '🎯',
  Lats: '🦅',
  Traps: '⬆️',
  Abdominals: '🔥',
  Obliques: '↔️',
  Quads: '🦵',
  Hamstrings: '🦵',
  Glutes: '🍑',
  Calves: '🦶',
  Forearms: '✊',
  'Lower back': '🔙',
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Maps muscle colors from the full Mantine palette to the limited UI component palette
 * @param color - The color from muscleToColor mapping
 * @returns A color supported by Badge and ActionIcon components
 */
const mapToSupportedBadgeColor = (
  color: string
): 'blue' | 'red' | 'gray' | 'green' | 'yellow' | 'purple' | 'pink' => {
  const colorMap: Record<
    string,
    'blue' | 'red' | 'gray' | 'green' | 'yellow' | 'purple' | 'pink'
  > = {
    grape: 'purple',
    violet: 'purple',
    indigo: 'blue',
    cyan: 'blue',
    teal: 'green',
    lime: 'green',
    orange: 'yellow',
  }
  return (
    (colorMap[color] as
      | 'blue'
      | 'red'
      | 'gray'
      | 'green'
      | 'yellow'
      | 'purple'
      | 'pink') ||
    (color as 'blue' | 'red' | 'gray' | 'green' | 'yellow' | 'purple' | 'pink')
  )
}

/**
 * Maps muscle colors to ActionIcon supported colors
 * @param color - The color from muscleToColor mapping
 * @returns A color supported by ActionIcon component
 */
const mapToSupportedActionIconColor = (
  color: string
): 'blue' | 'red' | 'gray' | 'green' | 'yellow' => {
  const colorMap: Record<string, 'blue' | 'red' | 'gray' | 'green' | 'yellow'> =
    {
      grape: 'blue',
      violet: 'blue',
      indigo: 'blue',
      cyan: 'blue',
      teal: 'green',
      lime: 'green',
      orange: 'yellow',
      pink: 'red',
      purple: 'blue',
    }
  return (
    (colorMap[color] as 'blue' | 'red' | 'gray' | 'green' | 'yellow') ||
    (color as 'blue' | 'red' | 'gray' | 'green' | 'yellow')
  )
}

// ============================================================================
// Type Definitions
// ============================================================================

/** Valid difficulty levels for exercises */
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced'

/** Lowercase difficulty keys used in API response */
export type DifficultyKey = 'beginner' | 'intermediate' | 'advanced'

/** Muscle identifier string (e.g., 'Chest', 'Biceps', 'Lats') */
export type MuscleId = string

/** Equipment identifier string (e.g., 'dumbbell', 'barbell', 'none') */
export type EquipmentId = string

/** Exercise data from workout */
export interface Exercise {
  _id: string
  name?: string
  mainMuscle?: string
  difficulty?: DifficultyLevel
  equipment?: string[]
  [key: string]: unknown
}

/** Response from /api/muscles endpoint - raw muscle data with exercise counts */
export interface MuscleApiResponse {
  /** Muscle group identifier (e.g., 'Chest', 'Biceps') */
  _id: MuscleId
  /** Total count of exercises for this muscle */
  count: number
  /** Number of beginner exercises */
  beginner?: number
  /** Number of intermediate exercises */
  intermediate?: number
  /** Number of advanced exercises */
  advanced?: number
}

/** Processed muscle data with calculated count based on selected difficulties */
export interface ProcessedMuscleData extends MuscleApiResponse {
  /** Recalculated count based on selected difficulty filters */
  count: number
}

/** Props for the Muscles component */
export interface MusclesProps {
  /** Array of currently selected muscle IDs */
  muscles: MuscleId[]
  /** Function to update selected muscles */
  setMuscles: Dispatch<SetStateAction<MuscleId[]>>
  /** Array of exercises in the current workout */
  workout: Exercise[]
  /** Function to update the workout exercises */
  setWorkout: Dispatch<SetStateAction<Exercise[]>>
  /** Array of selected equipment IDs */
  equipment?: EquipmentId[]
  /** Function to update selected difficulty levels */
  setDifficulties: Dispatch<SetStateAction<DifficultyLevel[]>>
  /** Array of currently selected difficulty levels */
  difficulties?: DifficultyLevel[]
}

// ============================================================================
// Component
// ============================================================================

/**
 * Muscles component displays an interactive muscle illustration
 * allowing users to select target muscle groups for their workout.
 *
 * @param props - Component props
 * @returns React element
 */
const Muscles = ({
  muscles,
  setMuscles,
  workout,
  setWorkout,
  equipment = [],
  difficulties = [],
}: MusclesProps): ReactElement => {
  // Build query string with sorted equipment for consistent caching
  const sortedEquipments: string = [...equipment].sort().join(',')
  const query: string = `?equipment=${sortedEquipments}`

  // Fetch muscle data from API using TanStack Query
  const { data: musclesData = [], error, isLoading } = useMusclesQuery(query)
  const data = musclesData

  // Process muscle data based on selected difficulties
  const muscleData: ProcessedMuscleData[] = (
    difficulties.length
      ? data.map(
          (d): ProcessedMuscleData => ({
            ...d,
            count: difficulties.reduce(
              (acc: number, curr: DifficultyLevel) =>
                acc + (d[curr.toLowerCase() as DifficultyKey] || 0),
              0
            ),
          })
        )
      : data
  ).filter((d): boolean => d.count > 0)

  // State for muscle list filter
  const [muscleFilter, setMuscleFilter] = useState<string>('')

  const { colorScheme } = useTheme()
  const isDark = colorScheme === 'dark'

  // Filter muscles based on search input
  const filteredMuscles = muscleData.filter((muscle) =>
    muscle._id.toLowerCase().includes(muscleFilter.toLowerCase())
  )

  /**
   * Toggles a muscle's selection state and resets workout if needed
   * @param id - The muscle ID to toggle
   */
  const toggleMuscle = (id: MuscleId): void => {
    if (muscles.includes(id)) {
      setMuscles(muscles.filter((e): boolean => e !== id))
    } else {
      setMuscles([...muscles, id])
    }

    if (workout.length) {
      setWorkout([]) // reset on muscle change
    }
  }

  /**
   * Add a muscle to the workout selection
   * @param id - The muscle ID to add
   */
  const addMuscle = (id: MuscleId): void => {
    if (!muscles.includes(id)) {
      setMuscles([...muscles, id])
      if (workout.length) {
        setWorkout([]) // reset on muscle change
      }
    }
  }

  /**
   * Remove a specific muscle from selection
   */
  const removeMuscle = (id: MuscleId): void => {
    setMuscles(muscles.filter((e): boolean => e !== id))
    if (workout.length) {
      setWorkout([])
    }
  }

  /**
   * Get the exercise count for a specific muscle
   */
  const getExerciseCount = (muscleId: MuscleId): number => {
    const muscle = muscleData.find((m) => m._id === muscleId)
    return muscle?.count || 0
  }

  /**
   * Get the total exercises available for selected muscles
   */
  const getTotalExercises = (): number => {
    return muscles.reduce(
      (total, muscleId) => total + getExerciseCount(muscleId),
      0
    )
  }

  return (
    <Box className='relative py-4'>
      <FullscreenLoader isVisible={isLoading} />

      {error && (
        <div
          role='alert'
          className='mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300'
        >
          Could not load muscle data. Please check your connection and try
          again.
        </div>
      )}

      <Stack spacing='lg'>
        {/* Header Section */}
        <Box sx={{ textAlign: 'center' }}>
          <Group spacing='xs' position='center' mb='xs'>
            <IconTargetArrow
              size={20}
              color={theme.colors.blue[isDark ? 4 : 6]}
            />
            <Text
              size='lg'
              weight={600}
              sx={{
                color: isDark ? theme.colors.gray[2] : theme.colors.gray[8],
              }}
            >
              Target Your Muscles
            </Text>
          </Group>
          <Text
            size='sm'
            sx={{
              color: isDark ? theme.colors.gray[5] : theme.colors.gray[6],
              fontStyle: 'italic',
              textAlign: 'center',
            }}
          >
            Click on the body diagram to select muscles (2-3 recommended)
          </Text>
        </Box>

        {/* Selected Muscles Panel */}
        <Paper
          p='md'
          radius='md'
          withBorder
          className='bg-gray-50/50 dark:bg-gray-800/50 border-gray-300 dark:border-gray-700'
        >
          <Group position='apart' align='center' mb='sm'>
            <Group spacing='xs'>
              <Text
                size='sm'
                weight={500}
                align='center'
                sx={{
                  color: isDark ? theme.colors.gray[3] : theme.colors.gray[7],
                  textAlign: 'center',
                }}
              >
                Selected Muscles
              </Text>
              <Tooltip label='These muscles will be targeted in your workout'>
                <Box
                  component='span'
                  style={{ display: 'flex', cursor: 'help' }}
                >
                  <IconInfoCircle size={14} color={theme.colors.gray[5]} />
                </Box>
              </Tooltip>
            </Group>
            {muscles.length > 0 && (
              <Badge size='sm' variant='light' color='blue'>
                {getTotalExercises()} exercises available
              </Badge>
            )}
          </Group>

          {muscles.length === 0 ? (
            <Text size='sm' color='dimmed' align='center' className='py-2'>
              No muscles selected yet. Click on the diagram below to get
              started!
            </Text>
          ) : (
            <Group spacing='xs'>
              {muscles.map((muscleId) => {
                const rawColor =
                  muscleToColor[muscleId as keyof typeof muscleToColor] ||
                  'blue'
                const badgeColor = mapToSupportedBadgeColor(rawColor)
                return (
                  <Box
                    key={muscleId}
                    component='span'
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      cursor: 'default',
                      transition:
                        'transform 150ms ease, box-shadow 150ms ease, background-color 300ms ease-in-out, border-color 300ms ease-in-out',
                    }}
                    className='hover:scale-[1.02]'
                  >
                    <Badge
                      size='lg'
                      variant='filled'
                      color={badgeColor}
                      style={{ paddingRight: '6px' }}
                      radius='full'
                    >
                      <Box
                        component='span'
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <Text
                          size='sm'
                          weight={500}
                          sx={{ textTransform: 'capitalize', color: 'white' }}
                        >
                          {MUSCLE_ICONS[muscleId] || '🎯'} {muscleId}
                        </Text>
                        <Text
                          component='span'
                          size='xs'
                          sx={{ opacity: 0.8, color: 'white' }}
                        >
                          ({getExerciseCount(muscleId)})
                        </Text>
                        <Box
                          component='span'
                          onClick={(e) => {
                            e.stopPropagation()
                            removeMuscle(muscleId)
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            cursor: 'pointer',
                            marginLeft: '4px',
                          }}
                        >
                          <IconX size={12} />
                        </Box>
                      </Box>
                    </Badge>
                  </Box>
                )
              })}
            </Group>
          )}

          {/* Recommendation indicator */}
          {muscles.length > 0 && muscles.length < 2 && (
            <Text
              size='xs'
              sx={{ color: theme.colors.yellow[6] }}
              mt='sm'
              align='center'
            >
              💡 Consider adding 1-2 more muscles for a balanced workout
            </Text>
          )}
          {muscles.length > 3 && (
            <Text
              size='xs'
              sx={{ color: theme.colors.orange[6] }}
              mt='sm'
              align='center'
            >
              ⚠️ Many muscles selected - consider focusing on 2-3 for better
              results
            </Text>
          )}
        </Paper>

        {/* Illustration Section */}
        <Box
          sx={(theme) => ({
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: theme.spacing.md,
            borderRadius: theme.radius.lg,
            background: isDark
              ? `linear-gradient(135deg, ${theme.fn.rgba(theme.colors.dark[8], 0.6)} 0%, ${theme.fn.rgba(theme.colors.dark[7], 0.4)} 100%)`
              : `linear-gradient(135deg, ${theme.fn.rgba(theme.colors.gray[1], 0.8)} 0%, ${theme.fn.rgba(theme.colors.gray[0], 0.5)} 100%)`,
            border: `1px solid ${isDark ? theme.colors.dark[5] : theme.colors.gray[3]}`,
            transition:
              'background 300ms ease-in-out, border-color 300ms ease-in-out',
          })}
        >
          <Illustration
            toggleMuscle={toggleMuscle}
            muscles={muscles}
            exerciseCount={muscleData}
          />
        </Box>

        {/* Legend */}
        <Group position='center' spacing='lg'>
          <Group spacing='xs'>
            <Box
              sx={(theme) => ({
                width: 16,
                height: 16,
                borderRadius: 4,
                background: theme.colors.blue[5],
                transition: 'background-color 300ms ease-in-out',
              })}
            />
            <Text size='xs' color='dimmed'>
              Selected
            </Text>
          </Group>
          <Group spacing='xs'>
            <Box
              sx={(theme) => ({
                width: 16,
                height: 16,
                borderRadius: 4,
                background: isDark
                  ? theme.colors.dark[3]
                  : theme.colors.gray[4],
                transition: 'background-color 300ms ease-in-out',
              })}
            />
            <Text size='xs' color='dimmed'>
              Available
            </Text>
          </Group>
          <Group spacing='xs'>
            <Box
              sx={(theme) => ({
                width: 16,
                height: 16,
                borderRadius: 4,
                background: isDark
                  ? theme.colors.dark[6]
                  : theme.colors.gray[2],
                opacity: 0.5,
                transition:
                  'background-color 300ms ease-in-out, opacity 300ms ease-in-out',
              })}
            />
            <Text size='xs' color='dimmed'>
              No exercises
            </Text>
          </Group>
        </Group>

        {/* Filterable Muscle List Section */}
        <Paper
          p='md'
          radius='md'
          withBorder
          className='bg-gray-50/50 dark:bg-gray-800/50 border-gray-300 dark:border-gray-700'
        >
          <Stack spacing='md'>
            <Group position='apart' align='center'>
              <Text
                size='sm'
                weight={500}
                sx={{
                  color: isDark ? theme.colors.gray[3] : theme.colors.gray[7],
                }}
              >
                Available Muscles
              </Text>
              <Badge size='sm' variant='light' color='gray'>
                {filteredMuscles.length} of {muscleData.length}
              </Badge>
            </Group>

            {/* Search/Filter Input */}
            <TextInput
              placeholder='Search muscles...'
              icon={<IconSearch size={16} />}
              value={muscleFilter}
              onChange={(e) => setMuscleFilter(e.currentTarget.value)}
              rightSection={
                muscleFilter && (
                  <ActionIcon
                    size='sm'
                    variant='subtle'
                    onClick={() => setMuscleFilter('')}
                    aria-label='Clear search'
                  >
                    <IconX size={14} />
                  </ActionIcon>
                )
              }
            />

            {/* Muscle Grid List */}
            {filteredMuscles.length === 0 ? (
              <Text size='sm' color='dimmed' align='center' className='py-4'>
                No muscles found matching &quot;{muscleFilter}&quot;
              </Text>
            ) : (
              <SimpleGrid
                cols={3}
                spacing='sm'
                className='md:grid-cols-2 sm:grid-cols-1'
              >
                {filteredMuscles.map((muscle) => {
                  const isSelected = muscles.includes(muscle._id)
                  const rawMuscleColor =
                    muscleToColor[muscle._id as keyof typeof muscleToColor] ||
                    'blue'
                  const actionIconColor =
                    mapToSupportedActionIconColor(rawMuscleColor)

                  return (
                    <Paper
                      key={muscle._id}
                      p='sm'
                      radius='sm'
                      withBorder
                      className={`cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm ${
                        isSelected
                          ? 'bg-blue-100/50 dark:bg-blue-900/30 border-blue-500 dark:border-blue-600'
                          : 'border-gray-300 dark:border-gray-700'
                      }`}
                      onClick={() =>
                        isSelected
                          ? removeMuscle(muscle._id)
                          : addMuscle(muscle._id)
                      }
                    >
                      <Group position='apart' noWrap>
                        <Group spacing='xs' noWrap>
                          <Text size='lg'>
                            {MUSCLE_ICONS[muscle._id] || '🎯'}
                          </Text>
                          <Box>
                            <Text
                              size='sm'
                              weight={500}
                              sx={{
                                color: isDark
                                  ? theme.colors.gray[2]
                                  : theme.colors.gray[8],
                              }}
                            >
                              {muscle._id}
                            </Text>
                            <Text size='xs' color='dimmed'>
                              {muscle.count} exercises
                            </Text>
                          </Box>
                        </Group>
                        <Tooltip
                          label={
                            isSelected
                              ? 'Remove from workout'
                              : 'Add to workout'
                          }
                          position='left'
                          withArrow
                        >
                          <ActionIcon
                            size='sm'
                            variant={isSelected ? 'filled' : 'light'}
                            color={isSelected ? actionIconColor : 'gray'}
                            onClick={(e) => {
                              e.stopPropagation()
                              if (isSelected) removeMuscle(muscle._id)
                              else addMuscle(muscle._id)
                            }}
                            aria-label={
                              isSelected
                                ? `Remove ${muscle._id}`
                                : `Add ${muscle._id}`
                            }
                          >
                            {isSelected ? (
                              <IconCheck size={14} />
                            ) : (
                              <IconPlus size={14} />
                            )}
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </Paper>
                  )
                })}
              </SimpleGrid>
            )}
          </Stack>
        </Paper>
      </Stack>
    </Box>
  )
}

export default Muscles
