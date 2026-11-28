import type { ReactElement } from 'react'
import { Link } from 'react-router-dom'
import {
  Text,
  Badge,
  Tooltip,
  Table,
  ActionIcon,
  Popover,
  CopyButton,
} from '@/components/ui'
import { IconTrash, IconRepeat, IconShare } from '@tabler/icons-react'
import { useSession } from '@/contexts/AuthContext'
import { muscleToColor } from '@/features/workout/components/Exercises/utils'
import type {
  WorkoutTableProps,
  ShareIconProps,
  Workout,
  WorkoutExercise,
  CopyButtonRenderProps,
  BadgeColor,
} from '@/types/workout.types'

// ============================================================================
// Constants
// ============================================================================

/** Share URL base for workout links */
const SHARE_URL_BASE = 'https://workout.lol/?share_id='

/** Tailwind classes for responsive visibility */
const RESPONSIVE_CLASSES = {
  /** Hidden on mobile (< 560px), visible as table on larger screens */
  desktopOnly: 'hidden sm:table',
  /** Visible on mobile (< 560px), hidden on larger screens */
  mobileOnly: 'block sm:hidden',
} as const

/** Tailwind classes for striped row backgrounds (mobile view) */
const ROW_BG_CLASSES = {
  even: 'bg-gray-50 dark:bg-[#1A1B1E]',
  odd: 'bg-white dark:bg-transparent',
} as const

// ============================================================================
// Helper Components
// ============================================================================

/**
 * ShareIcon component renders a copy-to-clipboard button for sharing workout links.
 * Shows a popover confirmation when the link is successfully copied.
 *
 * @param props - Component props
 * @returns React element
 */
const ShareIcon = ({
  workout = {},
  mobile = false,
}: ShareIconProps): ReactElement => {
  const shareUrl = `${SHARE_URL_BASE}${workout.id ?? ''}`

  return (
    <CopyButton value={shareUrl}>
      {({ copied, copy }: CopyButtonRenderProps) => (
        <>
          <Popover opened={copied}>
            <Popover.Target>
              <Tooltip label='Share workout'>
                <ActionIcon
                  color='green'
                  variant='subtle'
                  onClick={copy}
                  aria-label='Share workout'
                  className={mobile ? 'mr-4' : ''}
                >
                  <IconShare />
                </ActionIcon>
              </Tooltip>
            </Popover.Target>

            <Popover.Dropdown>Copied workout link!</Popover.Dropdown>
          </Popover>
        </>
      )}
    </CopyButton>
  )
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Determines if all exercises in a workout are completed
 * @param exercises - Array of workout exercises
 * @returns True if all exercises are completed
 */
const areAllExercisesCompleted = (exercises: WorkoutExercise[]): boolean =>
  exercises.every((e: WorkoutExercise): boolean => Boolean(e.completed))

/**
 * Formats the workout date for display
 * @param dateString - ISO date string
 * @returns Formatted date string (YYYY-MM-DD)
 */
const formatWorkoutDate = (dateString: string): string =>
  dateString.slice(0, 10)

/**
 * Gets the Tailwind background classes for a row based on index
 * @param index - Row index
 * @returns Tailwind class string for background color
 */
const getRowBackgroundClass = (index: number): string =>
  index % 2 === 0 ? ROW_BG_CLASSES.even : ROW_BG_CLASSES.odd

/**
 * Gets the badge color for a muscle group
 * @param muscle - Muscle group name
 * @returns Badge color string
 */
const getMuscleColor = (muscle: string): BadgeColor =>
  (muscleToColor as Record<string, BadgeColor | undefined>)[muscle] ?? 'gray'

// ============================================================================
// Sub-Components
// ============================================================================

interface ExerciseBadgesProps {
  exercises: WorkoutExercise[]
  keyPrefix: string
}

/**
 * Renders exercise badges with muscle group colors
 */
const ExerciseBadges = ({
  exercises,
  keyPrefix,
}: ExerciseBadgesProps): ReactElement => (
  <>
    {exercises.map(
      (exercise: WorkoutExercise, index: number): ReactElement => (
        <Tooltip key={`${keyPrefix}-${index}`} label={exercise.mainMuscle}>
          <Badge
            color={getMuscleColor(exercise.mainMuscle)}
            variant='outline'
            className='mr-2.5 my-1'
          >
            {exercise.title}
          </Badge>
        </Tooltip>
      )
    )}
  </>
)

interface WorkoutActionsProps {
  workout: Workout
  deleteWorkout?: (id: string) => void
  isLoggedIn: boolean
  mobile?: boolean
}

/**
 * Renders action buttons for a workout (share, repeat, delete)
 */
const WorkoutActions = ({
  workout,
  deleteWorkout,
  isLoggedIn,
  mobile = false,
}: WorkoutActionsProps): ReactElement => {
  /**
   * Handles delete button click with null safety
   */
  const handleDelete = (): void => {
    deleteWorkout?.(workout.id)
  }

  return (
    <>
      {isLoggedIn && <ShareIcon workout={workout} mobile={mobile} />}
      <Tooltip label='Repeat workout'>
        <ActionIcon
          component={Link}
          to={`/?repeat_id=${workout.id}`}
          color='blue'
          variant='subtle'
          aria-label='Repeat workout'
          className={mobile ? 'mr-3' : ''}
        >
          <IconRepeat />
        </ActionIcon>
      </Tooltip>
      <Tooltip label='Delete workout'>
        <ActionIcon
          aria-label='Delete workout'
          color='red'
          variant='subtle'
          onClick={handleDelete}
        >
          <IconTrash />
        </ActionIcon>
      </Tooltip>
    </>
  )
}

interface WorkoutDateDisplayProps {
  workout: Workout
}

/**
 * Renders workout date with completion indicator
 */
const WorkoutDateDisplay = ({
  workout,
}: WorkoutDateDisplayProps): ReactElement => (
  <Text fw='bold'>
    {areAllExercisesCompleted(workout.exercises) && '✅ '}
    {formatWorkoutDate(workout.created_at)}
  </Text>
)

// ============================================================================
// Main Component
// ============================================================================

/**
 * WorkoutTable component displays a list of workouts in both desktop table
 * and mobile-friendly card layouts. Supports workout sharing, repeating,
 * and deletion when not in view-only mode.
 *
 * @param props - Component props
 * @returns React element containing responsive workout display
 */
const WorkoutTable = ({
  workouts,
  deleteWorkout,
  viewOnly = false,
}: WorkoutTableProps): ReactElement => {
  const { data: session } = useSession()

  // Determine if user is logged in for showing share functionality
  const isLoggedIn: boolean = Boolean(
    session && session.user && session.user.email
  )

  return (
    <>
      {/* Desktop Table View */}
      <Table striped className={RESPONSIVE_CLASSES.desktopOnly}>
        <thead>
          <tr>
            <th className='w-32.5'>Date</th>
            <th>Exercises</th>
            {!viewOnly && <th />}
          </tr>
        </thead>
        <tbody>
          {workouts.map(
            (workout: Workout, index: number): ReactElement => (
              <tr key={`workout-history-${index}`}>
                <td>
                  <WorkoutDateDisplay workout={workout} />
                </td>
                <td>
                  <ExerciseBadges
                    exercises={workout.exercises}
                    keyPrefix={`history-${index}`}
                  />
                </td>
                {!viewOnly && (
                  <>
                    {isLoggedIn && (
                      <td>
                        <ShareIcon workout={workout} />
                      </td>
                    )}
                    <td>
                      <Tooltip label='Repeat workout'>
                        <ActionIcon
                          component={Link}
                          to={`/?repeat_id=${workout.id}`}
                          color='blue'
                          variant='subtle'
                          aria-label='Repeat workout'
                        >
                          <IconRepeat />
                        </ActionIcon>
                      </Tooltip>
                    </td>
                    <td>
                      <Tooltip label='Delete workout'>
                        <ActionIcon
                          aria-label='Delete workout'
                          color='red'
                          variant='subtle'
                          onClick={(): void => deleteWorkout?.(workout.id)}
                        >
                          <IconTrash />
                        </ActionIcon>
                      </Tooltip>
                    </td>
                  </>
                )}
              </tr>
            )
          )}
        </tbody>
      </Table>

      {/* Mobile Card View */}
      <div className={RESPONSIVE_CLASSES.mobileOnly}>
        {workouts.map(
          (workout: Workout, index: number): ReactElement => (
            <div
              key={`workout-history-mobile-${index}`}
              className={`p-3 mb-3 ${getRowBackgroundClass(index)}`}
            >
              <div className='flex justify-between'>
                <Text fw='bold' mb='sm'>
                  {areAllExercisesCompleted(workout.exercises) && '✅ '}
                  {formatWorkoutDate(workout.created_at)}
                </Text>

                {!viewOnly && (
                  <div className='flex'>
                    <WorkoutActions
                      workout={workout}
                      deleteWorkout={deleteWorkout}
                      isLoggedIn={isLoggedIn}
                      mobile={true}
                    />
                  </div>
                )}
              </div>
              <ExerciseBadges
                exercises={workout.exercises}
                keyPrefix={`history-mobile-${index}`}
              />
            </div>
          )
        )}
      </div>
    </>
  )
}

export default WorkoutTable
