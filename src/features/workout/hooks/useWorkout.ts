import { useWorkoutQuery } from '@/lib/queries'
import type { WorkoutApiResponse } from '@/lib/queries'

/**
 * Custom hook to fetch workout data by ID
 *
 * Uses TanStack Query for caching and revalidation.
 *
 * @param id - Workout ID to fetch
 * @returns Object containing workout data and loading state
 */
const useWorkout = (
  id: string | undefined
): { data: WorkoutApiResponse | null | undefined; isLoading: boolean } => {
  const { data, isLoading } = useWorkoutQuery(id)

  return { data, isLoading }
}

export default useWorkout
