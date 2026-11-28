/**
 * Profile Types
 *
 * Comprehensive type definitions for profile-related components, hooks, and API interactions.
 */

import type { Dispatch, SetStateAction } from 'react'
import type { Workout } from '@/types/workout.types'

// ============================================================================
// User Data Types
// ============================================================================

/** User data structure */
export interface User {
  /** User's email address */
  email?: string
  /** User's URL slug for profile */
  slug?: string
  /** Array of user's workouts */
  workouts?: Workout[]
  /** Array of user's equipment IDs */
  equipment?: string[]
}

/** Account data structure returned from useAccount hook */
export interface AccountData {
  /** Whether data is still loading */
  isLoading: boolean
  /** User data or undefined if not available */
  data?: User
}

/** Setter function type for account updates */
export type SetAccountFn = (user: User) => void | Promise<unknown>

/** Return type for useAccount hook */
export type UseAccountReturn = [AccountData, SetAccountFn]

// ============================================================================
// Local Storage Types
// ============================================================================

/** Local storage data wrapper */
export interface LocalStorageData<T = Record<string, unknown>> {
  /** Whether data is still loading */
  isLoading: boolean
  /** Stored data */
  data: T
}

/** Local storage setter function type */
export type SetLocalStorageFn<T = Record<string, unknown>> = Dispatch<
  SetStateAction<T>
>

/** Return type for useLocalStorage hook */
export type UseLocalStorageReturn<T = Record<string, unknown>> = [
  LocalStorageData<T>,
  SetLocalStorageFn<T>,
]

// ============================================================================
// API Response Types
// ============================================================================

/** User API response */
export type UserApiResponse = User

/** Exercises API response */
export interface ExercisesApiResponse {
  _id: string
  [key: string]: unknown
}

/** User by slug API response */
export interface UserBySlugApiResponse {
  slug: string
  workouts: Record<string, Workout>
}

/** Error API response */
export interface ApiErrorResponse {
  message?: string
  error?: string
}

// ============================================================================
// useGetUserBySlug Hook Types
// ============================================================================

/** Return type for useGetUserBySlug hook */
export interface UseGetUserBySlugReturn {
  /** Whether data is still loading */
  isLoading: boolean
  /** Error object if request failed */
  isError: Error | undefined
  /** Array of workouts from the user profile */
  workouts: Workout[]
}

// ============================================================================
// Component Props Types
// ============================================================================

/** Props for the ProfileBySlug component */
export interface ProfileBySlugProps {
  /** Array of workouts to display */
  workouts: Workout[]
}

/** Props for the profile Header component */
export interface ProfileHeaderProps {
  /** User's profile slug */
  slug: string | undefined
}

// ============================================================================
// Session & Auth Types (re-exported for convenience)
// ============================================================================

export type {
  SessionUser,
  SessionData,
  SessionState,
  UseSessionReturn,
} from '@/types/auth.types'

// ============================================================================
// Delete Workout Handler Type
// ============================================================================

/** Type for workout deletion callback */
export type DeleteWorkoutFn = (workoutId: string) => void
