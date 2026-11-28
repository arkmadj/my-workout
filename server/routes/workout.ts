import express from 'express'
import type { Request, Response, Router as RouterType } from 'express'
import { getUserByQuery } from '../db/db-helper.js'
const Router = express.Router

// ============================================================================
// Type Definitions
// ============================================================================

/** Exercise set data containing reps information */
interface ExerciseSet {
  reps?: number
  weight?: number
  [key: string]: unknown
}

/** Exercise data within a workout */
interface WorkoutExercise {
  /** Unique exercise identifier */
  _id: string
  /** Alternative ID field */
  id?: string
  /** Exercise display title */
  title: string
  /** Primary muscle group targeted */
  mainMuscle: string
  /** Whether the exercise has been completed */
  completed?: boolean
  /** Array of sets performed for this exercise */
  sets?: ExerciseSet[]
  /** Exercise difficulty level */
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced'
  /** Equipment required for this exercise */
  equipment?: string[]
  /** Additional properties that may be present */
  [key: string]: unknown
}

/** Complete workout data structure */
interface Workout {
  /** Unique workout identifier */
  id: string
  /** ISO date string of when workout was created */
  created_at: string
  /** Array of exercises in this workout */
  exercises: WorkoutExercise[]
  /** User ID who owns this workout */
  user_id?: string
  /** Additional properties that may be present */
  [key: string]: unknown
}

/** User data structure returned from database */
interface User {
  _id: string
  email: string
  username?: string
  slug?: string
  workouts: Workout[]
  [key: string]: unknown
}

/** Query parameters for the GET /workout endpoint */
interface WorkoutQueryParams {
  id?: string
}

/** Error response structure for workout not found */
interface WorkoutNotFoundError {
  error: {
    message: string
    details: string
  }
}

/** Generic error response structure */
interface GenericErrorResponse {
  error: string
}

// ============================================================================
// Router Setup
// ============================================================================

const router: RouterType = Router()

// ============================================================================
// Route Handlers
// ============================================================================

/**
 * GET /workout
 * Retrieves a workout by its ID
 *
 * @query id - The workout ID to fetch
 * @returns The workout data if found, or an error response
 */
router.get(
  '/',
  async (
    req: Request<
      object,
      Workout | WorkoutNotFoundError | GenericErrorResponse,
      object,
      WorkoutQueryParams
    >,
    res: Response<Workout | WorkoutNotFoundError | GenericErrorResponse | void>
  ): Promise<Response<
    Workout | WorkoutNotFoundError | GenericErrorResponse | void
  > | void> => {
    const { id } = req.query

    if (!id) {
      return res.status(404).send()
    }

    try {
      const users: User[] = await getUserByQuery({ 'workouts.id': id })
      const user: User | undefined = users[0]

      if (!user) {
        return res.status(404).json({
          error: {
            message: 'Workout not found',
            details: `The requested workout could not be found. This may occur if the workout does not exist or has been deleted by its creator.`,
          },
        })
      }

      const workout: Workout | undefined = user.workouts.find(
        (w: Workout): boolean => w.id === id
      )

      if (!workout) {
        return res.status(404).json({
          error: {
            message: 'Workout not found',
            details: `The workout was not found in the user's workout list.`,
          },
        })
      }

      res.status(200).json(workout)
    } catch (error: unknown) {
      console.error('Error fetching workout:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  }
)

export default router
