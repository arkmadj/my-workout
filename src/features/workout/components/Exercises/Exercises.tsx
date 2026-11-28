import type { ReactElement, Dispatch, SetStateAction } from 'react'
import { useEffect, useState } from 'react'
import { useTheme } from '@/contexts/ThemeContext'
import {
  Text,
  Skeleton,
  Button,
  ActionIcon,
  Tooltip,
  ThemeIcon,
  Modal,
} from '@/components/ui'
import { useDisclosure } from '@/hooks/useDisclosure'
import {
  IconArrowsShuffle,
  IconClick,
  IconTrash,
  IconPlus,
  IconArrowsMoveVertical,
} from '@tabler/icons-react'
import {
  DragDropContext,
  Draggable,
  type DropResult,
  type DroppableProvided,
  type DraggableProvided,
  type DraggableStateSnapshot,
} from 'react-beautiful-dnd'
import StrictModeDroppable from '@/features/workout/components/Exercises/StrictModeDroppable'
import {
  sortByPropertyWithHighDistribution,
  muscleToColor,
  shuffle,
  type MuscleGroup,
} from '@/features/workout/components/Exercises/utils'
import SelectModal, {
  type Exercise,
} from '@/features/workout/components/Exercises/SelectModal'
import VideoIcon from '@/features/workout/components/Exercises/VideoIcon'
import { useExercisesQuery } from '@/lib/queries'

// ============================================================================
// Type Definitions
// ============================================================================

/** Valid difficulty levels for filtering exercises */
type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced'

/**
 * Props interface for the Exercises component.
 * Defines all the required props with explicit type annotations.
 */
export interface ExercisesProps {
  /** Array of selected equipment identifiers */
  equipment: string[]
  /** Array of selected muscle group identifiers */
  muscles: string[]
  /** Current workout array (selected exercises) */
  workout: Exercise[]
  /** State setter function to update the workout array */
  setWorkout: Dispatch<SetStateAction<Exercise[]>>
  /** Array of selected difficulty levels for filtering */
  difficulties: DifficultyLevel[]
}

// ============================================================================
// TailwindCSS Class Constants
// ============================================================================

/** Main container for exercises list */
const EXERCISES_CONTAINER_CLASSES = 'space-y-3 sm:space-y-2'

/** Base classes for the loading skeleton container */
const SKELETON_CONTAINER_CLASSES = 'w-full space-y-3'

/** Base classes for skeleton row items - card-like appearance */
const SKELETON_ROW_CLASSES =
  'p-4 rounded-xl bg-white/60 dark:bg-gray-800/40 border border-gray-200/50 dark:border-gray-700/30 flex flex-col sm:flex-row sm:items-center gap-3'

/** Classes for the skeleton content wrapper */
const SKELETON_CONTENT_CLASSES = 'flex items-center gap-3 flex-1'

/** Classes for skeleton actions */
const SKELETON_ACTIONS_CLASSES = 'flex items-center gap-2 mt-2 sm:mt-0'

/** Base classes for exercise item - card style with hover effect (light mode) */
const EXERCISE_ITEM_BASE_LIGHT =
  'group flex-1 p-3 sm:p-4 rounded-xl bg-white/70 hover:bg-white border border-gray-200/60 hover:border-gray-300 shadow-sm hover:shadow-md transition-colors transition-shadow duration-200 ease-out'

/** Base classes for exercise item - card style with hover effect (dark mode) */
const EXERCISE_ITEM_BASE_DARK =
  'group flex-1 p-3 sm:p-4 rounded-xl bg-gray-800/50 hover:bg-gray-800/70 border border-gray-700/40 hover:border-gray-600 shadow-sm hover:shadow-md transition-colors transition-shadow duration-200 ease-out'

/** Classes for exercise item when dragging (light mode) - no transitions to prevent animation glitches */
const EXERCISE_ITEM_DRAGGING_LIGHT =
  'flex-1 p-3 sm:p-4 rounded-xl bg-blue-50 border-2 border-dashed border-blue-300 shadow-lg ring-2 ring-blue-200/50'

/** Classes for exercise item when dragging (dark mode) - no transitions to prevent animation glitches */
const EXERCISE_ITEM_DRAGGING_DARK =
  'flex-1 p-3 sm:p-4 rounded-xl bg-gray-800 border-2 border-dashed border-gray-500 shadow-lg ring-2 ring-gray-600/50'

/** Classes for exercise content layout */
const EXERCISE_CONTENT_CLASSES =
  'flex flex-col sm:flex-row sm:items-center gap-3'

/** Classes for exercise info section */
const EXERCISE_INFO_CLASSES = 'flex items-center gap-2 flex-1 min-w-0'

/** Classes for the drag handle area */
const DRAG_HANDLE_CLASSES =
  'flex items-center justify-center w-6 h-6 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors cursor-grab active:cursor-grabbing shrink-0'

/** Classes for exercise title section */
const EXERCISE_TITLE_CLASSES = 'flex items-center gap-2 min-w-0 flex-1'

/** Classes for exercise title text */
const EXERCISE_TITLE_TEXT_CLASSES =
  'font-medium text-gray-800 dark:text-gray-100 truncate'

/** Classes for exercise actions section */
const EXERCISE_ACTIONS_CLASSES =
  'flex items-center gap-2 flex-wrap sm:flex-nowrap justify-start sm:justify-end'

/** Classes for action buttons */
const ACTION_BUTTON_CLASSES = 'text-xs sm:text-sm'

/** Classes for the add button container */
const ADD_BUTTON_CONTAINER_CLASSES = 'mt-4 sm:mt-3'

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Gets the appropriate Tailwind classes for an exercise item based on drag state
 *
 * @param isDragging - Whether the item is currently being dragged
 * @param isDarkMode - Whether dark mode is enabled
 * @returns The appropriate CSS class string
 */
const getExerciseItemClasses = (
  isDragging: boolean,
  isDarkMode: boolean
): string => {
  if (isDragging) {
    return isDarkMode
      ? EXERCISE_ITEM_DRAGGING_DARK
      : EXERCISE_ITEM_DRAGGING_LIGHT
  }
  return isDarkMode ? EXERCISE_ITEM_BASE_DARK : EXERCISE_ITEM_BASE_LIGHT
}

// ============================================================================
// Component
// ============================================================================

/**
 * Exercises component for displaying and managing workout exercises.
 *
 * Features:
 * - Fetches exercises based on selected equipment and muscles
 * - Filters exercises by difficulty level
 * - Supports drag-and-drop reordering
 * - Allows shuffling, picking, adding, and removing exercises
 *
 * @param props - Component props
 * @returns React element containing the exercises management UI
 */
const Exercises = ({
  equipment,
  muscles,
  workout,
  setWorkout,
  difficulties,
}: ExercisesProps): ReactElement => {
  const { colorScheme } = useTheme()
  const defaultCount: number = Math.round(6 / muscles.length) || 1 // default around 6 exercises
  const sortedEquipments: string = [...equipment].sort().join(',')
  const sortedMuscles: string = [...muscles].sort().join(',')
  const query: string = `?equipment=${sortedEquipments}&muscles=${sortedMuscles}`

  // Fetch exercises using TanStack Query
  const { data: exercisesData = [], isLoading } = useExercisesQuery(query)

  // Cast the API response to Exercise[] for proper typing
  const data = exercisesData as unknown as Exercise[]

  // Modal state management
  const [opened, { open, close }] = useDisclosure(false)
  const [defaultSelected, setDefaultSelected] = useState<string | undefined>(
    undefined
  )
  const [exerciseIndex, setExerciseIndex] = useState<number | undefined>(
    undefined
  )

  // Filter exercises by difficulty if difficulties are selected
  const exerciseData: Exercise[] = difficulties.length
    ? data.filter(
        (d: Exercise): boolean =>
          d.difficulty !== undefined && difficulties.includes(d.difficulty)
      )
    : data

  /**
   * Effect to initialize workout with distributed exercises on first load
   */
  useEffect((): void => {
    // first load
    if (exerciseData.length && !workout.length) {
      const exercises: Exercise[] = shuffle([...exerciseData]).reduce(
        (acc: Exercise[], curr: Exercise): Exercise[] => {
          if (
            acc.filter(
              (e: Exercise): boolean => e.mainMuscle === curr.mainMuscle
            ).length < defaultCount
          ) {
            return [...acc, curr]
          } else {
            return acc
          }
        },
        []
      )
      const sortedArray: Exercise[] = sortByPropertyWithHighDistribution(
        exercises,
        'mainMuscle'
      )

      setWorkout(sortedArray)
    }
  }, [exerciseData, defaultCount, workout, setWorkout])

  /**
   * Shuffles the current exercise with another one targeting the same muscle group
   *
   * @param exercise - The exercise to be replaced
   */
  const shuffleExercise = (exercise: Exercise): void => {
    const newExercise: Exercise | undefined = shuffle([...exerciseData])
      .filter((e: Exercise): boolean => e.mainMuscle === exercise.mainMuscle)
      .find(
        (e: Exercise): boolean =>
          !workout.find((w: Exercise): boolean => w._id === e._id)
      )

    if (newExercise) {
      const newWorkout: Exercise[] = [...workout]
      const exerciseIndex: number = workout.findIndex(
        (w: Exercise): boolean => w._id === exercise._id
      )
      newWorkout[exerciseIndex] = newExercise

      setWorkout(newWorkout)
    }
  }

  /**
   * Opens the exercise selection modal for picking a specific exercise
   *
   * @param exercise - The exercise to be replaced
   */
  const selectExercise = (exercise: Exercise): void => {
    const index: number = workout.findIndex(
      (w: Exercise): boolean => w._id === exercise._id
    )

    setDefaultSelected(exercise.mainMuscle)
    setExerciseIndex(index)

    open()
  }

  /**
   * Removes an exercise from the workout
   *
   * @param exercise - The exercise to be removed
   */
  const removeExercise = (exercise: Exercise): void => {
    const newWorkout: Exercise[] = workout.filter(
      (w: Exercise): boolean => w._id !== exercise._id
    )

    setWorkout(newWorkout)
  }

  /**
   * Opens the exercise selection modal for adding a new exercise
   */
  const addNewExercise = (): void => {
    setDefaultSelected(undefined)
    setExerciseIndex(undefined)

    open()
  }

  /**
   * Handles drag-and-drop reordering of exercises
   *
   * @param result - The drag result object from react-beautiful-dnd
   */
  const onDragEnd = (result: DropResult): void => {
    if (!result.destination) return

    const sourceIndex: number = result.source.index
    const destinationIndex: number = result.destination.index

    const newList: Exercise[] = Array.from(workout)
    const [movedExercise] = newList.splice(sourceIndex, 1)

    newList.splice(destinationIndex, 0, movedExercise)

    const updatedList: Exercise[] = newList.map(
      (exercise: Exercise, index: number): Exercise => ({
        ...exercise,
        sort: index + 1,
      })
    )

    setWorkout(updatedList)
  }

  return (
    <div className='mt-6'>
      {/* Loading Skeleton State */}
      {(isLoading || !workout.length) && (
        <div className={SKELETON_CONTAINER_CLASSES}>
          {[...Array(6)].map((_: unknown, i: number) => (
            <div key={i} className={SKELETON_ROW_CLASSES}>
              <div className={SKELETON_CONTENT_CLASSES}>
                <Skeleton height={24} width={24} radius='md' />
                <Skeleton height={28} width={28} radius='xl' />
                <Skeleton
                  height={18}
                  width={i % 2 === 0 ? '45%' : '55%'}
                  radius='sm'
                />
                <Skeleton height={24} width={24} radius='sm' />
              </div>
              <div className={SKELETON_ACTIONS_CLASSES}>
                <Skeleton height={28} width={70} radius='md' />
                <Skeleton height={28} width={60} radius='md' />
                <Skeleton height={28} width={28} radius='md' />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Exercises List */}
      {!isLoading && !!workout.length && (
        <DragDropContext onDragEnd={onDragEnd}>
          <StrictModeDroppable droppableId='exercises'>
            {(provided: DroppableProvided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={EXERCISES_CONTAINER_CLASSES}
              >
                {workout.map((exercise: Exercise, index: number) => (
                  <Draggable
                    draggableId={exercise._id}
                    index={index}
                    key={exercise._id}
                  >
                    {(
                      draggableProvided: DraggableProvided,
                      snapshot: DraggableStateSnapshot
                    ) => {
                      const isDarkMode: boolean = colorScheme === 'dark'
                      return (
                        <div
                          className={getExerciseItemClasses(
                            snapshot.isDragging,
                            isDarkMode
                          )}
                          ref={draggableProvided.innerRef}
                          {...draggableProvided.draggableProps}
                        >
                          <div className={EXERCISE_CONTENT_CLASSES}>
                            {/* Exercise Info Section */}
                            <div className={EXERCISE_INFO_CLASSES}>
                              {/* Drag Handle */}
                              <div
                                {...draggableProvided.dragHandleProps}
                                className={DRAG_HANDLE_CLASSES}
                              >
                                <IconArrowsMoveVertical size='1rem' />
                              </div>

                              {/* Muscle Badge */}
                              <Tooltip label={exercise.mainMuscle} withArrow>
                                <ThemeIcon
                                  className='cursor-pointer shrink-0'
                                  size={28}
                                  variant='light'
                                  color={
                                    muscleToColor[
                                      exercise.mainMuscle as MuscleGroup
                                    ]
                                  }
                                  radius='xl'
                                >
                                  {exercise.mainMuscle.slice(0, 1)}
                                </ThemeIcon>
                              </Tooltip>

                              {/* Title and Video */}
                              <div className={EXERCISE_TITLE_CLASSES}>
                                <Text
                                  className={EXERCISE_TITLE_TEXT_CLASSES}
                                  size='sm'
                                >
                                  {exercise.title}
                                </Text>
                                <VideoIcon url={exercise.videos[0]} />
                              </div>
                            </div>

                            {/* Actions Section */}
                            <div className={EXERCISE_ACTIONS_CLASSES}>
                              <Button
                                compact
                                variant='light'
                                color='blue'
                                className={ACTION_BUTTON_CLASSES}
                                onClick={(): void => shuffleExercise(exercise)}
                                leftIcon={<IconArrowsShuffle size='0.875rem' />}
                                disabled={
                                  workout.filter(
                                    (e: Exercise): boolean =>
                                      e.mainMuscle === exercise.mainMuscle
                                  ).length ===
                                  exerciseData.filter(
                                    (e: Exercise): boolean =>
                                      e.mainMuscle === exercise.mainMuscle
                                  ).length
                                }
                              >
                                Shuffle
                              </Button>
                              <Button
                                compact
                                variant='light'
                                color='blue'
                                className={ACTION_BUTTON_CLASSES}
                                onClick={(): void => selectExercise(exercise)}
                                leftIcon={<IconClick size='0.875rem' />}
                              >
                                Pick
                              </Button>
                              <Tooltip label='Remove exercise' withArrow>
                                <ActionIcon
                                  variant='light'
                                  color='red'
                                  size='md'
                                  radius='md'
                                  onClick={(): void => removeExercise(exercise)}
                                >
                                  <IconTrash size='1rem' />
                                </ActionIcon>
                              </Tooltip>
                            </div>
                          </div>
                        </div>
                      )
                    }}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </StrictModeDroppable>
        </DragDropContext>
      )}

      {/* Add Exercise Button */}
      <div className={ADD_BUTTON_CONTAINER_CLASSES}>
        <Button
          variant='light'
          color='blue'
          radius='md'
          leftIcon={<IconPlus size='1rem' />}
          onClick={addNewExercise}
          className='transition-all duration-200 hover:shadow-md'
        >
          Add Exercise
        </Button>
      </div>

      {/* Exercise Selection Modal */}
      <Modal
        opened={opened}
        onClose={close}
        title='Choose Exercise'
        size='md'
        radius='lg'
        centered
      >
        <SelectModal
          exercises={exerciseData}
          workout={workout}
          setWorkout={setWorkout}
          close={close}
          defaultMuscle={defaultSelected}
          index={exerciseIndex}
        />
      </Modal>
    </div>
  )
}

export default Exercises
