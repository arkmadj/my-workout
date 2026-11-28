import { useEffect, type ReactElement } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '@/contexts/ThemeContext'
import {
  Paper,
  Group,
  Text,
  Badge,
  Divider,
  Stack,
  ThemeIcon,
  Title,
} from '@/components/ui'
import { IconCalendar, IconHistory, IconTrophy } from '@tabler/icons-react'
import Layout from '@/components/layout/Layout/Layout'
import Calendar from '@/features/workout/components/Calendar/Calendar'
import WorkoutTable from '@/features/workout/components/WorkoutTable/WorkoutTable'
import Form from '@/features/profile/components/ProfileForm/ProfileForm'
import useAccount from '@/hooks/useAccount'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useSession } from '@/contexts/AuthContext'
import type { User, AccountData, DeleteWorkoutFn } from '@/types/profile.types'
import type { UseSessionReturn } from '@/types/auth.types'
import type { Workout } from '@/types/workout.types'

// ============================================================================
// Types
// ============================================================================

/** Local storage user data structure */
interface LocalStorageUserData {
  workouts?: Workout[]
  equipment?: string[]
}

// ============================================================================
// Component
// ============================================================================

/**
 * Profile page component displaying the user's workout history, calendar,
 * and profile management form.
 *
 * Features:
 * - Activity calendar showing workout history
 * - Workout history table with delete functionality
 * - Profile form for authenticated users
 * - Prompt for unauthenticated users to sign up/sign in
 *
 * @returns The rendered profile page
 */
export default function Profile(): ReactElement {
  // Hooks
  const { data: session } = useSession() as UseSessionReturn
  const { colorScheme } = useTheme()
  const isDark: boolean = colorScheme === 'dark'
  const [account = {} as AccountData, setAccount] = useAccount()
  const [localStorageUser, setLocalStorage] =
    useLocalStorage<LocalStorageUserData>('user')
  const { data: user = {} as User } = account

  // Sort workouts by creation date (newest first)
  const workouts: Workout[] = (user.workouts || []).sort(
    (a: Workout, b: Workout) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  // Calculate workout stats
  const totalWorkouts: number = workouts.length
  const completedWorkouts: number = workouts.filter(
    (w: Workout) => w.exercises && w.exercises.every((e) => e.completed)
  ).length

  // Initialize data after registration
  useEffect((): void => {
    if (
      session &&
      user.email &&
      !user.workouts &&
      !user.equipment &&
      !localStorageUser.isLoading
    ) {
      const { workouts = [], equipment = [] } = localStorageUser.data || {}
      setAccount({ ...user, workouts, equipment })
      setLocalStorage({} as LocalStorageUserData)
    }
  }, [session, user, localStorageUser, setLocalStorage, setAccount])

  /**
   * Deletes a workout by ID
   * @param id - Workout ID to delete
   */
  const deleteWorkout: DeleteWorkoutFn = (id: string): void => {
    const filteredWorkouts = (user.workouts || []).filter(
      (w: Workout) => w.id !== id
    )
    setAccount({ ...user, workouts: filteredWorkouts })
  }

  return (
    <Layout>
      {/* Unauthenticated user prompt */}
      {!session && (
        <Paper
          p='md'
          mb='lg'
          radius='md'
          shadow='xs'
          style={{ backgroundColor: isDark ? '#0a2a48' : '#e0f2fe' }}
        >
          <Text size='sm' c={isDark ? 'gray.3' : 'gray.7'} fs='italic'>
            Your progress is stored in your browser.
            <br />
            <Link
              to='/sign-up'
              className='text-blue-600 dark:text-blue-400 hover:underline font-medium'
            >
              Create an account
            </Link>{' '}
            or{' '}
            <Link
              to='/sign-in'
              className='text-blue-600 dark:text-blue-400 hover:underline font-medium'
            >
              Log-in
            </Link>{' '}
            to ensure it is not getting lost
          </Text>
        </Paper>
      )}

      {/* Profile form for authenticated users */}
      {session && session.user && <Form />}

      {/* Activity Calendar Section */}
      <Paper
        p='lg'
        radius='md'
        shadow='xs'
        mb='lg'
        style={{ backgroundColor: isDark ? '#25262b' : '#f8f9fa' }}
      >
        <Group mb='md'>
          <ThemeIcon color='green' variant='light' size='lg' radius='md'>
            <IconCalendar size={20} />
          </ThemeIcon>
          <div>
            <Title order={4}>Activity Calendar</Title>
            <Text size='xs' c='dimmed'>
              Your workout activity over time
            </Text>
          </div>
        </Group>
        <Divider mb='md' />
        <Calendar variant='full' workouts={workouts} />
      </Paper>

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
                {totalWorkouts > 0
                  ? `${totalWorkouts} workout${totalWorkouts !== 1 ? 's' : ''} logged`
                  : 'Start your fitness journey'}
              </Text>
            </div>
          </Group>
          {totalWorkouts > 0 && (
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

        {workouts.length === 0 ? (
          <Stack align='center' py='xl' spacing='md'>
            <ThemeIcon color='gray' variant='light' size={60} radius='xl'>
              <IconHistory size={30} />
            </ThemeIcon>
            <div style={{ textAlign: 'center' }}>
              <Text fw={600} size='lg' className='mb-1'>
                No workouts yet
              </Text>
              <Text c='dimmed' size='sm'>
                Complete your first workout to start tracking your progress!
              </Text>
            </div>
          </Stack>
        ) : (
          <WorkoutTable workouts={workouts} deleteWorkout={deleteWorkout} />
        )}
      </Paper>
    </Layout>
  )
}
