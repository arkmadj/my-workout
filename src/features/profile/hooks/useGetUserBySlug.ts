import type { Workout } from '@/types/workout.types'
import type { UseGetUserBySlugReturn } from '@/types/profile.types'
import { useUserBySlugQuery } from '@/lib/queries'

// ============================================================================
// Hook
// ============================================================================

/**
 * Custom hook to fetch user profile data by URL slug.
 *
 * Uses TanStack Query for caching and revalidation. Returns workouts associated
 * with the user profile.
 *
 * @param slug - User's profile slug to fetch
 * @returns Object containing loading state, error state, and workouts array
 *
 * @example
 * ```tsx
 * const { isLoading, isError, workouts } = useGetUserBySlug('john-doe')
 *
 * if (isLoading) return <Loader />
 * if (isError) return <Error />
 *
 * return <WorkoutList workouts={workouts} />
 * ```
 */
export default function useGetUserBySlug(
  slug: string | undefined
): UseGetUserBySlugReturn {
  const { data, error, isLoading } = useUserBySlugQuery(slug)

  // Transform the workouts object to an array
  const workouts: Workout[] = data?.workouts
    ? (Object.values(data.workouts) as Workout[])
    : []

  return {
    isLoading,
    isError: error ?? undefined,
    workouts,
  }
}
