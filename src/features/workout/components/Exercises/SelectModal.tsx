import type { ReactElement, Dispatch, SetStateAction } from 'react'
import { Button, Flex, Accordion, Badge, Text } from '@/components/ui'
import { IconCheck } from '@tabler/icons-react'
import VideoIcon from '@/features/workout/components/Exercises/VideoIcon'
import {
  muscleToColor,
  type MuscleGroup,
} from '@/features/workout/components/Exercises/utils'

// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Exercise data structure used in the SelectModal component.
 * Contains the essential properties needed to display and select exercises.
 */
export interface Exercise {
  /** Unique identifier for the exercise */
  _id: string
  /** Display title of the exercise */
  title: string
  /** Primary muscle group targeted by this exercise */
  mainMuscle: string
  /** Array of video URLs demonstrating the exercise */
  videos: string[]
  /** Exercise difficulty level */
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced'
  /** Equipment required for this exercise */
  equipment?: string[]
  /** Allow additional properties for extensibility */
  [key: string]: unknown
}

/**
 * Props interface for the SelectModal component.
 */
export interface SelectModalProps {
  /** Array of available exercises to choose from */
  exercises: Exercise[]
  /** Current workout array (selected exercises) */
  workout: Exercise[]
  /** State setter function to update the workout array */
  setWorkout: Dispatch<SetStateAction<Exercise[]>>
  /** Default muscle group to expand in the accordion */
  defaultMuscle?: string
  /** Index position for replacing an existing exercise (undefined for append) */
  index?: number
  /** Callback function to close the modal */
  close: () => void
}

// ============================================================================
// Component
// ============================================================================

/**
 * SelectModal displays a list of exercises organized by muscle group,
 * allowing users to select exercises to add to their workout.
 *
 * Exercises are grouped into an accordion by their primary muscle group.
 * Users can select an exercise to either:
 * - Replace an existing exercise at a specific index
 * - Append a new exercise to the workout
 *
 * @param props - Component props
 * @returns React element containing the exercise selection accordion
 *
 * @example
 * ```tsx
 * <SelectModal
 *   exercises={exerciseList}
 *   workout={currentWorkout}
 *   setWorkout={setCurrentWorkout}
 *   defaultMuscle="Chest"
 *   index={0}
 *   close={() => setModalOpen(false)}
 * />
 * ```
 */
const SelectModal = ({
  exercises,
  workout,
  setWorkout,
  defaultMuscle,
  index,
  close,
}: SelectModalProps): ReactElement => {
  // Extract unique muscle groups from exercises and sort alphabetically
  const allMuscles: string[] = [
    ...new Set(exercises.map((e: Exercise): string => e.mainMuscle)),
  ].sort()

  /**
   * Handles exercise selection - either replaces exercise at index
   * or appends to workout if no index specified
   *
   * @param selectedExercise - The exercise to add to the workout
   */
  const selectExercise = (selectedExercise: Exercise): void => {
    if (index === 0 || index !== undefined) {
      // Replace exercise at the specified index
      const newWorkout: Exercise[] = [
        ...workout.slice(0, index),
        selectedExercise,
        ...workout.slice(index + 1),
      ]
      setWorkout(newWorkout)
    } else {
      // Append exercise to the end of workout
      setWorkout([...workout, selectedExercise])
    }
    close()
  }

  /**
   * Checks if an exercise is already in the workout
   *
   * @param exerciseId - The ID of the exercise to check
   * @returns True if the exercise is already in the workout
   */
  const isExerciseInWorkout = (exerciseId: string): boolean => {
    return workout.some((w: Exercise): boolean => w._id === exerciseId)
  }

  /**
   * Gets the count of exercises for a muscle group
   */
  const getExerciseCount = (muscle: string): number => {
    return exercises.filter((e: Exercise): boolean => e.mainMuscle === muscle)
      .length
  }

  return (
    <div className='max-h-[60vh] overflow-y-auto'>
      <Accordion
        defaultValue={defaultMuscle}
        classNames={{
          item: 'bg-gray-50/50 dark:bg-gray-800/30 border border-gray-200/50 dark:border-gray-700/30',
          control: 'hover:bg-gray-100/50 dark:hover:bg-gray-700/30',
          content: 'pt-0',
        }}
      >
        {allMuscles.map((muscle: string) => (
          <Accordion.Item key={muscle} value={muscle}>
            <Accordion.Control>
              <Flex align='center' gap='sm'>
                <Badge
                  color={muscleToColor[muscle as MuscleGroup] || 'gray'}
                  variant='light'
                  radius='xl'
                  size='sm'
                >
                  {muscle.slice(0, 1)}
                </Badge>
                <Text fw={500} size='sm'>
                  {muscle}
                </Text>
                <Badge color='gray' variant='outline' size='xs' radius='sm'>
                  {getExerciseCount(muscle)}
                </Badge>
              </Flex>
            </Accordion.Control>
            <Accordion.Panel>
              <div className='space-y-1 py-2'>
                {exercises
                  .filter((e: Exercise): boolean => e.mainMuscle === muscle)
                  .map((exercise: Exercise) => {
                    const isSelected = isExerciseInWorkout(exercise._id)
                    return (
                      <Flex
                        key={`full-list-${exercise._id}`}
                        align='center'
                        gap='xs'
                        className={`p-2 rounded-lg transition-colors ${
                          isSelected
                            ? 'bg-blue-50/50 dark:bg-blue-900/20'
                            : 'hover:bg-gray-100/50 dark:hover:bg-gray-700/30'
                        }`}
                      >
                        <Button
                          compact
                          variant={isSelected ? 'light' : 'subtle'}
                          color={isSelected ? 'green' : 'blue'}
                          disabled={isSelected}
                          onClick={(): void => selectExercise(exercise)}
                          leftIcon={
                            isSelected ? (
                              <IconCheck size='0.875rem' />
                            ) : undefined
                          }
                          className='flex-1 justify-start text-left'
                        >
                          <Text size='sm' truncate className='max-w-50'>
                            {exercise.title}
                          </Text>
                        </Button>
                        <VideoIcon url={exercise.videos[0]} />
                      </Flex>
                    )
                  })}
              </div>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  )
}

export default SelectModal
