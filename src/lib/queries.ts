/**
 * TanStack Query Hooks
 *
 * Centralized query hooks for data fetching using TanStack Query.
 * Replaces SWR with improved caching, mutations, and error handling.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { UseQueryResult, UseMutationResult } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type {
  User,
  UserApiResponse,
  ExercisesApiResponse,
  UserBySlugApiResponse,
} from '@/types/profile.types'
import type { MuscleApiResponse } from '@/features/workout/components/Muscles/Muscles'

// ============================================================================
// Query Keys Factory
// ============================================================================

/**
 * Query keys factory for consistent key management
 * Enables efficient cache invalidation and updates
 */
export const queryKeys = {
  // User queries
  user: (email: string | undefined) => ['user', email] as const,
  userBySlug: (slug: string | undefined) => ['user', 'slug', slug] as const,

  // Exercise queries
  exercises: (query: string) => ['exercises', query] as const,
  exercisesByIds: (ids: string[]) =>
    ['exercises', 'byIds', ids.join(',')] as const,

  // Muscle queries
  muscles: (query: string) => ['muscles', query] as const,

  // Workout queries
  workout: (id: string | undefined) => ['workout', id] as const,
} as const

// ============================================================================
// User Hooks
// ============================================================================

/**
 * Fetches user data from the API
 */
const fetchUser = async (
  email: string | undefined
): Promise<UserApiResponse | undefined> => {
  if (!email) return undefined
  return api.get<UserApiResponse>('/api/user')
}

/**
 * Hook for fetching current user data
 * @param email - User's email (used to determine if fetch should proceed)
 */
export function useUserQuery(
  email: string | undefined
): UseQueryResult<UserApiResponse | undefined, Error> {
  return useQuery({
    queryKey: queryKeys.user(email),
    queryFn: () => fetchUser(email),
    enabled: !!email,
  })
}

/**
 * Updates user data via API
 */
const updateUser = async (user: User): Promise<UserApiResponse> => {
  return api.put<UserApiResponse>('/api/user', user)
}

/**
 * Hook for updating user data with optimistic updates
 */
export function useUpdateUserMutation(): UseMutationResult<
  UserApiResponse,
  Error,
  { email: string | undefined; user: User }
> {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ user }) => updateUser(user),
    onMutate: async ({ email, user }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.user(email) })

      // Snapshot the previous value
      const previousUser = queryClient.getQueryData(queryKeys.user(email))

      // Optimistically update
      queryClient.setQueryData(queryKeys.user(email), user)

      return { previousUser }
    },
    onError: (_err, { email }, context) => {
      // Rollback on error
      if (context?.previousUser) {
        queryClient.setQueryData(queryKeys.user(email), context.previousUser)
      }
    },
    onSettled: (_data, _error, { email }) => {
      // Refetch after mutation settles
      void queryClient.invalidateQueries({ queryKey: queryKeys.user(email) })
    },
  })
}

// ============================================================================
// User By Slug Hook
// ============================================================================

/**
 * Fetches user data by slug from the API
 */
const fetchUserBySlug = async (
  slug: string | undefined
): Promise<UserBySlugApiResponse | undefined> => {
  if (!slug) return undefined
  return api.get<UserBySlugApiResponse>(`/api/user/${slug}`)
}

/**
 * Hook for fetching user profile by URL slug
 * @param slug - User's profile slug
 */
export function useUserBySlugQuery(
  slug: string | undefined
): UseQueryResult<UserBySlugApiResponse | undefined, Error> {
  return useQuery({
    queryKey: queryKeys.userBySlug(slug),
    queryFn: () => fetchUserBySlug(slug),
    enabled: !!slug,
  })
}

// ============================================================================
// Exercises Hooks
// ============================================================================

/**
 * Fetches exercises by query parameters
 */
const fetchExercises = async (
  query: string
): Promise<ExercisesApiResponse[]> => {
  return api.get<ExercisesApiResponse[]>(`/api/exercises${query}`)
}

/**
 * Hook for fetching exercises by equipment and muscles
 * @param query - Query string with equipment and muscles filters
 */
export function useExercisesQuery(
  query: string
): UseQueryResult<ExercisesApiResponse[], Error> {
  return useQuery({
    queryKey: queryKeys.exercises(query),
    queryFn: () => fetchExercises(query),
    enabled: !!query,
  })
}

/**
 * Fetches exercise data for given IDs (POST request)
 */
const fetchExercisesByIds = async (
  ids: string[]
): Promise<ExercisesApiResponse[] | undefined> => {
  if (!ids || ids.length === 0) return undefined
  return api.post<ExercisesApiResponse[]>('/api/exercises', { ids })
}

/**
 * Hook for fetching exercises by IDs
 * @param ids - Array of exercise IDs to fetch
 */
export function useExercisesByIdsQuery(
  ids: string[]
): UseQueryResult<ExercisesApiResponse[] | undefined, Error> {
  return useQuery({
    queryKey: queryKeys.exercisesByIds(ids),
    queryFn: () => fetchExercisesByIds(ids),
    enabled: ids.length > 0,
  })
}

// ============================================================================
// Muscles Hooks
// ============================================================================

/**
 * Fetches muscle data from the API
 */
const fetchMuscles = async (query: string): Promise<MuscleApiResponse[]> => {
  return api.get<MuscleApiResponse[]>(`/api/muscles${query}`)
}

/**
 * Hook for fetching muscle data
 * @param query - Query string with equipment filter
 */
export function useMusclesQuery(
  query: string
): UseQueryResult<MuscleApiResponse[], Error> {
  return useQuery({
    queryKey: queryKeys.muscles(query),
    queryFn: () => fetchMuscles(query),
  })
}

// ============================================================================
// Workout Hooks
// ============================================================================

/** Workout API response type */
export interface WorkoutApiResponse {
  _id?: string
  [key: string]: unknown
}

/**
 * Fetches workout data by ID
 */
const fetchWorkout = async (
  id: string | undefined
): Promise<WorkoutApiResponse | null> => {
  if (!id) return null
  return api.get<WorkoutApiResponse>(`/api/workout?id=${id}`)
}

/**
 * Hook for fetching a workout by ID
 * @param id - Workout ID
 */
export function useWorkoutQuery(
  id: string | undefined
): UseQueryResult<WorkoutApiResponse | null, Error> {
  return useQuery({
    queryKey: queryKeys.workout(id),
    queryFn: () => fetchWorkout(id),
    enabled: !!id,
  })
}
