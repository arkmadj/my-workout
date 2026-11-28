import type { ReactElement } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '@/contexts/ThemeContext'
import { Text, Menu, ActionIcon, Avatar, Tooltip } from '@/components/ui'
import {
  IconLogin,
  IconUserPlus,
  IconLogout,
  IconSun,
  IconMoonStars,
  IconUser,
  IconEye,
} from '@tabler/icons-react'
import { useSession, useAuth } from '@/contexts/AuthContext'
import useAccount from '@/hooks/useAccount.ts'
import Calendar from '@/features/workout/components/Calendar/Calendar.tsx'
import ReleaseNotes from '@/components/layout/Header/ReleaseNotes'
import styles from '@/components/layout/Header/Header.module.css'

// ============================================================================
// Type Definitions
// ============================================================================

/**
 * User session data structure
 */
interface SessionUser {
  /** User's email address */
  email: string
  /** User's display name */
  username?: string
  /** User's profile slug */
  slug?: string
}

/**
 * Session data from auth context
 */
interface SessionData {
  /** User information */
  user: SessionUser
}

/**
 * Session hook return type
 */
interface UseSessionReturn {
  /** Session data, null if not authenticated, undefined if loading */
  data: SessionData | null | undefined
  /** Authentication status */
  status: 'loading' | 'authenticated' | 'unauthenticated'
}

/**
 * Auth hook return type
 */
interface UseAuthReturn {
  /** Sign out function */
  signOut: () => Promise<void>
  /** Sign in function */
  signIn: (
    provider?: string,
    credentials?: Record<string, string>
  ) => Promise<unknown>
  /** Check session function */
  checkSession: () => Promise<void>
}

/**
 * Workout exercise data
 */
interface WorkoutExercise {
  /** Exercise ID */
  id: string
  /** Whether the exercise is completed */
  completed?: boolean
  /** Additional exercise properties */
  [key: string]: unknown
}

/**
 * Workout data structure
 */
interface Workout {
  /** Workout creation timestamp */
  created_at: string
  /** List of exercises in the workout */
  exercises: WorkoutExercise[]
  /** Additional workout properties */
  [key: string]: unknown
}

/**
 * User data from account hook
 */
interface UserData {
  /** User's workouts */
  workouts?: Workout[]
  /** Additional user properties */
  [key: string]: unknown
}

/**
 * Account data wrapper
 */
interface AccountData {
  /** Whether account data is loading */
  isLoading?: boolean
  /** User data */
  data?: UserData
}

/**
 * Account hook return type
 */
type UseAccountReturn = [AccountData, (newUser: UserData) => Promise<unknown>]

/**
 * Icon size configuration
 */
type IconSize = string | number

/**
 * Menu width configuration
 */
type MenuWidth = number | string

// ============================================================================
// Constants
// ============================================================================

/** Size for theme toggle icon */
const THEME_ICON_SIZE: IconSize = '1.1rem'

/** Size for menu item icons */
const MENU_ICON_SIZE: number = 14

/** Menu dropdown width */
const MENU_WIDTH: MenuWidth = 200

/** App title */
const APP_TITLE: string = 'My Workout'

/** Logo image path */
const LOGO_PATH: string = '/logo-small.png'

/** Logo alt text */
const LOGO_ALT: string = 'happy dumbbell logo'

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Generate user avatar initials from email
 * @param email - User's email address
 * @returns Two-character uppercase initials or empty string
 */
const generateUserAvatar = (email: string | undefined): string => {
  if (!email) return ''
  return email.substring(0, 2).toUpperCase()
}

/**
 * Get the appropriate title class based on color scheme
 * @param isDark - Whether dark mode is active
 * @returns CSS class name for title
 */
const getTitleClassName = (isDark: boolean): string => {
  return isDark ? styles.titleDark : styles.title
}

// ============================================================================
// Component
// ============================================================================

/**
 * Header component that displays the application navigation bar.
 *
 * Features:
 * - Logo and app title with link to home
 * - Workout calendar widget
 * - Release notes indicator
 * - Dark/light mode toggle
 * - User avatar menu with authentication options
 *
 * @returns Header component JSX element
 */
const Header = (): ReactElement => {
  // Hooks
  const { data: session }: UseSessionReturn = useSession() as UseSessionReturn
  const { signOut }: UseAuthReturn = useAuth() as UseAuthReturn
  const [account = {} as AccountData]: UseAccountReturn =
    useAccount() as UseAccountReturn
  const { colorScheme, toggleColorScheme } = useTheme()

  // Derived state
  const isDark: boolean = colorScheme === 'dark'
  const { data: user = {} as UserData }: AccountData = account
  const userAvatar: string = session?.user?.email
    ? generateUserAvatar(session.user.email)
    : ''
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userWorkouts: any[] = user.workouts || []

  /**
   * Handle sign out action
   */
  const handleSignOut = async (): Promise<void> => {
    await signOut()
  }

  /**
   * Handle theme toggle
   */
  const handleThemeToggle = (): void => {
    toggleColorScheme()
  }

  return (
    <header className={styles.header}>
      {/* Logo and Title */}
      <Link
        to='/'
        className={`${styles.logoLink} ${isDark ? styles.logoLinkDark : ''}`}
      >
        <img className={styles.logo} alt={LOGO_ALT} src={LOGO_PATH} />
        <Text className={getTitleClassName(isDark)}>{APP_TITLE}</Text>
      </Link>

      {/* Right-side actions */}
      <div className={styles.actions}>
        {/* Calendar widget */}
        <div className={styles.actionWrapper}>
          <Calendar workouts={userWorkouts} />
        </div>

        {/* Release notes */}
        <div className={styles.actionWrapper}>
          <ReleaseNotes />
        </div>

        {/* Theme toggle */}
        <Tooltip
          label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          withArrow
          position='bottom'
        >
          <ActionIcon
            variant='subtle'
            color={isDark ? 'yellow' : 'blue'}
            onClick={handleThemeToggle}
            aria-label='Toggle color scheme'
            size='lg'
            radius='md'
            className={styles.themeToggle}
          >
            {isDark ? (
              <IconSun size={THEME_ICON_SIZE} stroke={1.5} />
            ) : (
              <IconMoonStars size={THEME_ICON_SIZE} stroke={1.5} />
            )}
          </ActionIcon>
        </Tooltip>

        {/* User menu */}
        <Menu shadow='md' width={MENU_WIDTH} position='bottom-end' withArrow>
          <Menu.Target>
            <Tooltip label='Account menu' withArrow position='bottom'>
              <Avatar
                radius='xl'
                color={userAvatar ? 'blue' : 'gray'}
                className={styles.avatar}
                size='md'
              >
                {userAvatar || <IconUser size={18} />}
              </Avatar>
            </Tooltip>
          </Menu.Target>

          <Menu.Dropdown>
            {/* User info section (when logged in) */}
            {session?.user?.email && (
              <>
                <Menu.Label>Signed in as {session.user.email}</Menu.Label>
                <Menu.Divider />
              </>
            )}

            {/* Profile links */}
            <Link to='/profile' className={styles.menuLink}>
              <Menu.Item leftIcon={<IconUser size={MENU_ICON_SIZE} />}>
                Profile
              </Menu.Item>
            </Link>

            {/* View My Profile link (authenticated users only) */}
            {session && (
              <Link to='/view-profile' className={styles.menuLink}>
                <Menu.Item leftIcon={<IconEye size={MENU_ICON_SIZE} />}>
                  View My Profile
                </Menu.Item>
              </Link>
            )}

            <Menu.Divider />

            {/* Unauthenticated menu items */}
            {!session && (
              <>
                <Link to='/sign-in' className={styles.menuLink}>
                  <Menu.Item leftIcon={<IconLogin size={MENU_ICON_SIZE} />}>
                    Login
                  </Menu.Item>
                </Link>
                <Link to='/sign-up' className={styles.menuLink}>
                  <Menu.Item leftIcon={<IconUserPlus size={MENU_ICON_SIZE} />}>
                    Sign Up
                  </Menu.Item>
                </Link>
              </>
            )}

            {/* Authenticated menu items */}
            {session && (
              <Menu.Item
                onClick={handleSignOut}
                leftIcon={<IconLogout size={MENU_ICON_SIZE} />}
                color='red'
              >
                Logout
              </Menu.Item>
            )}
          </Menu.Dropdown>
        </Menu>
      </div>
    </header>
  )
}

export default Header
