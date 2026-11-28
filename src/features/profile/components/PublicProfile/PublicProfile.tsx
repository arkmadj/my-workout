import type { ReactElement } from 'react'
import { useTheme } from '@/contexts/ThemeContext'
import {
  Paper,
  Title,
  Group,
  Text,
  Badge,
  Divider,
  Stack,
  ThemeIcon,
} from '@/components/ui'
import { IconCalendar, IconHistory, IconTrophy } from '@tabler/icons-react'
import WorkoutTable from '@/features/workout/components/WorkoutTable/WorkoutTable'
import Calendar from '@/features/workout/components/Calendar/Calendar'
import type { ProfileBySlugProps } from '@/types/profile.types'
import type { Workout, WorkoutExercise } from '@/types/workout.types'

// ============================================================================
// Component
// ============================================================================

/**
 * ProfileBySlug component displaying a user's public workout profile.
 *
 * Features:
 * - Activity calendar showing workout history (when workouts exist)
 * - Workout history table with workout statistics
 * - Responsive design with dark/light mode support
 *
 * @param props - Component props
 * @param props.workouts - Array of workouts to display
 * @returns The rendered profile component
 */
const ProfileBySlug = ({ workouts }: ProfileBySlugProps): ReactElement => {
  // Hooks
  const { colorScheme } = useTheme()
  const isDark: boolean = colorScheme === 'dark'
  const hasWorkouts: boolean = workouts.length > 0

  // Calculate workout stats
  const totalWorkouts: number = workouts.length
  const completedWorkouts: number = workouts.filter(
    (w: Workout) =>
      w.exercises && w.exercises.every((e: WorkoutExercise) => e.completed)
  ).length

  return (
    <Stack spacing='lg' className='mt-5'>
      {/* Activity Calendar Section */}
      {hasWorkouts && (
        <Paper
          p='lg'
          radius='md'
          shadow='xs'
          style={{ backgroundColor: isDark ? '#25262b' : '#f8f9fa' }}
        >
          <Group mb='md'>
            <ThemeIcon color='green' variant='light' size='lg' radius='md'>
              <IconCalendar size={20} />
            </ThemeIcon>
            <div>
              <Title order={4}>Activity Calendar</Title>
              <Text size='xs' c='dimmed'>
                Workout activity over time
              </Text>
            </div>
          </Group>
          <Divider mb='md' />
          <Calendar variant='full' workouts={workouts} />
        </Paper>
      )}

      {/* Workout History Section */}
      <Paper
        p='lg'
        radius='md'
        shadow='xs'
        style={{ backgroundColor: isDark ? '#25262b' : '#f8f9fa' }}
      >
        <Group mb='md'>
          <Group>
            <ThemeIcon color='blue' variant='light' size='lg' radius='md'>
              <IconHistory size={20} />
            </ThemeIcon>
            <div>
              <Title order={4}>Workout History</Title>
              <Text size='xs' c='dimmed'>
                {hasWorkouts
                  ? `${totalWorkouts} workout${totalWorkouts !== 1 ? 's' : ''} completed`
                  : 'No workouts recorded yet'}
              </Text>
            </div>
          </Group>
          {hasWorkouts && (
            <Group spacing='xs'>
              <Badge
                color='blue'
                variant='light'
                size='lg'
                leftSection={<IconHistory size={14} />}
              >
                {totalWorkouts} Total
              </Badge>
              <Badge
                color='green'
                variant='light'
                size='lg'
                leftSection={<IconTrophy size={14} />}
              >
                {completedWorkouts} Completed
              </Badge>
            </Group>
          )}
        </Group>
        <Divider mb='md' />

        {!hasWorkouts ? (
          <Stack align='center' spacing='md' className='py-8'>
            <ThemeIcon color='gray' variant='light' size={60} radius='xl'>
              <IconHistory size={30} />
            </ThemeIcon>
            <div style={{ textAlign: 'center' }}>
              <Text fw={600} size='lg' className='mb-1'>
                No workouts yet
              </Text>
              <Text c='dimmed' size='sm'>
                This user hasn&apos;t logged any workouts yet.
              </Text>
            </div>
          </Stack>
        ) : (
          <WorkoutTable workouts={workouts} viewOnly />
        )}
      </Paper>
    </Stack>
  )
}

export default ProfileBySlug
