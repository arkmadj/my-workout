import { useCallback } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useSession } from '@/contexts/AuthContext'
import {
  useUserQuery,
  useUpdateUserMutation,
  useExercisesByIdsQuery,
} from '@/lib/queries'
import type { User, AccountData, UseAccountReturn } from '@/types/profile.types'
import type { SessionData } from '@/types/auth.types'

// ============================================================================
// Types
// ============================================================================

/** User storage hook return type */
type UseUserStorageReturn = [AccountData, (user: User) => Promise<unknown>]

// ============================================================================
// useUserStorage Hook
// ============================================================================

/**
 * Hook for managing user data with server-side storage via TanStack Query
 * @param session - Current session data
 */
const useUserStorage = (
  session: SessionData | null | undefined
): UseUserStorageReturn => {
  const email = session?.user?.email
  const { data, isLoading } = useUserQuery(email)
  const updateMutation = useUpdateUserMutation()

  const setUser = useCallback(
    (newUser: User): Promise<unknown> => {
      return updateMutation.mutateAsync({ email, user: newUser })
    },
    [email, updateMutation]
  )

  return [{ isLoading, data: data as User | undefined }, setUser]
}

// ============================================================================
// useAccount Hook
// ============================================================================

/**
 * Main hook for managing user account data.
 * Automatically switches between localStorage (unauthenticated) and database
 * storage (authenticated) based on session state.
 *
 * Also enriches workout exercises with full exercise data from the database.
 *
 * @returns Tuple of [account data wrapper, setter function]
 */
export default function useAccount(): UseAccountReturn {
  const { data: session } = useSession()
  const [localStorageUser, setLocalStorage] = useLocalStorage<User>('user')
  const [databaseUser, setDatabaseUser] = useUserStorage(session)
  const user: AccountData = session === null ? localStorageUser : databaseUser
  const setUser = session === null ? setLocalStorage : setDatabaseUser

  const exerciseIds: string[] = (user?.data?.workouts || [])
    .map((w) => w.exercises.map((e) => e.id || e._id))
    .flat()
    .filter((id): id is string => typeof id === 'string')
  const uniqueIds: string[] = [...new Set(exerciseIds)]

  const { data: exercisesData, isLoading: exercisesLoading } =
    useExercisesByIdsQuery(uniqueIds)
  const data = exercisesData ?? []

  // inject database exercises into user workouts
  if (uniqueIds.length > 0 && data && data.length > 0 && user.data?.workouts) {
    user.data.workouts = user.data.workouts.map((w) => ({
      ...w,
      exercises: w.exercises.map((e) => ({
        ...e,
        ...data.find((ex) => ex._id === (e.id || e._id)),
      })),
    }))
  }

  if (session === undefined || exercisesLoading) {
    return [
      { isLoading: true, data: user.data },
      setUser as (user: User) => void,
    ]
  }

  return [user, setUser as (user: User) => void]
}
