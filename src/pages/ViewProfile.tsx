import { type ReactElement, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import type { NavigateFunction } from 'react-router-dom'
import { useTheme } from '@/contexts/ThemeContext'
import {
  Text,
  Paper,
  Group,
  Stack,
  Avatar,
  Badge,
  Divider,
  Button,
  SimpleGrid,
  ThemeIcon,
  Title,
} from '@/components/ui'
import type { ThemeIconProps } from '@/components/ui'
import {
  IconUser,
  IconMail,
  IconAt,
  IconBrandGoogle,
  IconBrandTwitter,
  IconLock,
  IconCalendar,
  IconActivity,
  IconTrophy,
  IconSettings,
  IconEdit,
  IconShare,
  IconCopy,
  IconExternalLink,
} from '@tabler/icons-react'
import toast from 'react-hot-toast'
import { copyToClipboard } from '@/utils/clipboard'
import Layout from '@/components/layout/Layout/Layout.tsx'
import { useSession, useAuth } from '@/contexts/AuthContext'
import useAccount from '@/hooks/useAccount.ts'
import type { UseSessionReturn } from '@/types/auth.types'

// ============================================================================
// Type Definitions
// ============================================================================

interface AccountData {
  data?: UserData
  isLoading?: boolean
}

interface UserData {
  email?: string
  slug?: string
  workouts?: WorkoutData[]
  equipment?: string[]
}

interface WorkoutData {
  id: string
  created_at: string
  exercises: unknown[]
}

interface StatCardProps {
  icon: ReactElement
  label: string
  value: string | number
  color: ThemeIconProps['color']
}

// ============================================================================
// Helper Components
// ============================================================================

/**
 * StatCard displays a single statistic with an icon
 */
const StatCard = ({
  icon,
  label,
  value,
  color,
}: StatCardProps): ReactElement => {
  const { colorScheme } = useTheme()
  const isDark = colorScheme === 'dark'

  return (
    <Paper
      p='md'
      radius='md'
      shadow='xs'
      style={{ backgroundColor: isDark ? '#25262b' : '#f8f9fa' }}
    >
      <Group>
        <ThemeIcon color={color} variant='light' size='lg' radius='md'>
          {icon}
        </ThemeIcon>
        <div>
          <Text size='xs' color='dimmed' tt='uppercase' fw={700}>
            {label}
          </Text>
          <Text fw={700} size='xl'>
            {value}
          </Text>
        </div>
      </Group>
    </Paper>
  )
}

/**
 * Get provider icon based on auth provider
 */
const getProviderIcon = (provider?: string): ReactElement => {
  switch (provider) {
    case 'google':
      return <IconBrandGoogle size={16} />
    case 'twitter':
      return <IconBrandTwitter size={16} />
    default:
      return <IconLock size={16} />
  }
}

/**
 * Get provider display name
 */
const getProviderName = (provider?: string): string => {
  switch (provider) {
    case 'google':
      return 'Google'
    case 'twitter':
      return 'Twitter/X'
    default:
      return 'Email & Password'
  }
}

/**
 * Generate user avatar initials from email
 */
const generateUserAvatar = (email?: string): string => {
  if (!email) return ''
  return email.substring(0, 2).toUpperCase()
}

// ============================================================================
// Main Component
// ============================================================================

/**
 * ViewProfile page component
 *
 * Displays user's personal information, account settings, and activity details
 * in a clear and organized manner.
 *
 * Features:
 * - Personal information display (email, username)
 * - Account settings overview (auth provider, profile slug)
 * - Activity statistics (total workouts, equipment count)
 * - Quick action buttons (edit profile, view public profile)
 *
 * @returns {ReactElement} The rendered view profile page
 */
export default function ViewProfile(): ReactElement {
  // Router hooks
  const navigate: NavigateFunction = useNavigate()

  // Auth and account hooks
  const { data: session }: UseSessionReturn = useSession() as UseSessionReturn
  const { signOut } = useAuth()
  const [account = {} as AccountData] = useAccount() as [AccountData, unknown]
  const { data: user = {} as UserData } = account

  // Theme hooks
  const { colorScheme } = useTheme()
  const isDark = colorScheme === 'dark'

  // Derived values
  const userEmail = session?.user?.email || user?.email
  const userSlug = session?.user?.slug || user?.slug
  const userProvider = session?.user?.provider
  const workouts = user?.workouts || []
  const equipment = user?.equipment || []
  const totalWorkouts = workouts.length
  const totalExercises = workouts.reduce(
    (acc, w) => acc + (w.exercises?.length || 0),
    0
  )

  // Redirect if not authenticated
  useEffect((): void => {
    if (session === null) {
      navigate('/sign-in')
    }
  }, [session, navigate])

  // Loading state
  if (session === undefined || account.isLoading) {
    return (
      <Layout isFetching>
        <Text>Loading profile...</Text>
      </Layout>
    )
  }

  // Not authenticated
  if (!session) {
    return (
      <Layout>
        <Paper
          p='xl'
          radius='md'
          shadow='xs'
          style={{ backgroundColor: isDark ? '#25262b' : '#f8f9fa' }}
        >
          <Stack align='center' spacing='md'>
            <IconUser size={48} color='gray' />
            <Text size='lg' fw={500}>
              Please sign in to view your profile
            </Text>
            <Group>
              <Button component={Link} to='/sign-in' variant='filled'>
                Sign In
              </Button>
              <Button component={Link} to='/sign-up' variant='outline'>
                Create Account
              </Button>
            </Group>
          </Stack>
        </Paper>
      </Layout>
    )
  }

  return (
    <Layout>
      {/* Page Header */}
      <Group position='apart' mb='xl'>
        <Title order={2}>My Profile</Title>
        <Group spacing='sm'>
          <Button
            component={Link}
            to='/profile'
            leftIcon={<IconEdit size={16} />}
            variant='outline'
          >
            Edit Profile
          </Button>
          {userSlug && (
            <>
              <Button
                component={Link}
                to={`/u/${userSlug}`}
                leftIcon={<IconExternalLink size={16} />}
                variant='light'
              >
                View Public Profile
              </Button>
              <Button
                onClick={async () => {
                  const url = `${window.location.origin}/u/${userSlug}`
                  await copyToClipboard(url)
                  toast.success('Profile link copied to clipboard!')
                }}
                leftIcon={<IconShare size={16} />}
                variant='subtle'
              >
                Share
              </Button>
            </>
          )}
        </Group>
      </Group>

      {/* Personal Information Section */}
      <Paper
        p='lg'
        radius='md'
        shadow='xs'
        mb='lg'
        style={{ backgroundColor: isDark ? '#25262b' : '#f8f9fa' }}
      >
        <Group mb='md'>
          <IconUser size={20} />
          <Title order={4}>Personal Information</Title>
        </Group>
        <Divider mb='md' />

        <Group align='start' spacing='xl'>
          <Avatar size='xl' radius='xl' color='blue'>
            {generateUserAvatar(userEmail)}
          </Avatar>

          <Stack spacing='xs'>
            {userEmail && (
              <Group spacing='xs'>
                <IconMail size={16} color='gray' />
                <Text size='sm' color='dimmed'>
                  Email:
                </Text>
                <Text size='sm' fw={500}>
                  {userEmail}
                </Text>
              </Group>
            )}

            {userSlug && (
              <Group spacing='xs'>
                <IconAt size={16} color='gray' />
                <Text size='sm' color='dimmed'>
                  Username:
                </Text>
                <Text size='sm' fw={500}>
                  {userSlug}
                </Text>
                <Badge size='sm' variant='outline' color='blue'>
                  @{userSlug}
                </Badge>
              </Group>
            )}

            {!userSlug && (
              <Group spacing='xs'>
                <IconAt size={16} color='gray' />
                <Text size='sm' color='dimmed'>
                  Username:
                </Text>
                <Text size='sm' fs='italic' color='dimmed'>
                  Not set
                </Text>
                <Button
                  size='xs'
                  variant='subtle'
                  component={Link}
                  to='/profile'
                >
                  Set username
                </Button>
              </Group>
            )}
          </Stack>
        </Group>
      </Paper>

      {/* Account Settings Section */}
      <Paper
        p='lg'
        radius='md'
        shadow='xs'
        mb='lg'
        style={{ backgroundColor: isDark ? '#25262b' : '#f8f9fa' }}
      >
        <Group mb='md'>
          <IconSettings size={20} />
          <Title order={4}>Account Settings</Title>
        </Group>
        <Divider mb='md' />

        <Stack spacing='md'>
          <Group spacing='xs'>
            {getProviderIcon(userProvider)}
            <Text size='sm' color='dimmed'>
              Authentication Method:
            </Text>
            <Badge
              variant='light'
              color={
                userProvider === 'google'
                  ? 'red'
                  : userProvider === 'twitter'
                    ? 'blue'
                    : 'gray'
              }
            >
              {getProviderName(userProvider)}
            </Badge>
          </Group>

          {userSlug && (
            <Group spacing='xs'>
              <IconUser size={16} color='gray' />
              <Text size='sm' color='dimmed'>
                Public Profile URL:
              </Text>
              <Text size='sm' fw={500} color='blue'>
                {window.location.origin}/u/{userSlug}
              </Text>
              <Button
                size='xs'
                variant='subtle'
                compact
                leftIcon={<IconCopy size={14} />}
                onClick={async () => {
                  const url = `${window.location.origin}/u/${userSlug}`
                  await copyToClipboard(url)
                  toast.success('Profile link copied to clipboard!')
                }}
              >
                Copy
              </Button>
            </Group>
          )}
        </Stack>
      </Paper>

      {/* Activity Statistics Section */}
      <Paper
        p='lg'
        radius='md'
        shadow='xs'
        mb='lg'
        style={{ backgroundColor: isDark ? '#25262b' : '#f8f9fa' }}
      >
        <Group mb='md'>
          <IconActivity size={20} />
          <Title order={4}>Activity Summary</Title>
        </Group>
        <Divider mb='md' />

        <SimpleGrid cols={1} className='md:grid-cols-3'>
          <StatCard
            icon={<IconTrophy size={20} />}
            label='Total Workouts'
            value={totalWorkouts}
            color='green'
          />
          <StatCard
            icon={<IconActivity size={20} />}
            label='Total Exercises'
            value={totalExercises}
            color='blue'
          />
          <StatCard
            icon={<IconCalendar size={20} />}
            label='Equipment Items'
            value={equipment.length}
            color='violet'
          />
        </SimpleGrid>
      </Paper>

      {/* Quick Actions Section */}
      <Paper
        p='lg'
        radius='md'
        shadow='xs'
        style={{ backgroundColor: isDark ? '#25262b' : '#f8f9fa' }}
      >
        <Group mb='md'>
          <IconSettings size={20} />
          <Title order={4}>Quick Actions</Title>
        </Group>
        <Divider mb='md' />

        <Group>
          <Button
            component={Link}
            to='/profile'
            leftIcon={<IconEdit size={16} />}
            variant='outline'
          >
            Edit Profile & Workouts
          </Button>
          <Button
            component={Link}
            to='/'
            leftIcon={<IconActivity size={16} />}
            variant='light'
          >
            Start New Workout
          </Button>
          <Button onClick={() => signOut()} color='red' variant='subtle'>
            Sign Out
          </Button>
        </Group>
      </Paper>
    </Layout>
  )
}
