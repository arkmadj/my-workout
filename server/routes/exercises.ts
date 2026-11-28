import express from 'express'
import type { Request, Response, Router as RouterType } from 'express'
import type { Document } from 'mongodb'
import mongodb from 'mongodb'
import type { ObjectId as ObjectIdType } from 'mongodb'
const { ObjectId } = mongodb
const Router = express.Router
import { getExercisesByAggregation } from '../db/db-helper.js'

// ============================================================================
// Type Definitions
// ============================================================================

/** Valid difficulty levels for exercises */
type ExerciseDifficulty = 'Beginner' | 'Intermediate' | 'Advanced'

/** Valid muscle group identifiers */
type MuscleId =
  | 'Chest'
  | 'Biceps'
  | 'Triceps'
  | 'Forearms'
  | 'Traps'
  | 'Lats'
  | 'Shoulders'
  | 'Abs'
  | 'Obliques'
  | 'Glutes'
  | 'Quads'
  | 'Hamstrings'
  | 'Calves'
  | 'Neck'
  | 'Lower back'

/** Exercise data structure returned from the database */
interface Exercise {
  /** MongoDB ObjectId for the exercise */
  _id: ObjectIdType
  /** Exercise display title */
  title: string
  /** Primary muscle targeted (derived from targets array) */
  mainMuscle: MuscleId
  /** Array of muscle groups targeted */
  targets: string[]
  /** Exercise category (e.g., 'Dumbbell', 'Barbell') */
  category: string
  /** Difficulty level of the exercise */
  difficulty: ExerciseDifficulty
  /** Equipment required for the exercise */
  equipment: string[]
  /** Additional properties that may be present */
  [key: string]: unknown
}

/** Request body for POST /exercises endpoint */
interface ExercisesByIdsRequestBody {
  /** Array of exercise IDs to fetch */
  ids: string[]
}

/** Query parameters for GET /exercises endpoint */
interface ExercisesFilterQueryParams {
  /** Comma-separated list of equipment filters */
  equipment?: string
  /** Comma-separated list of muscle group filters */
  muscles?: string
  /** Comma-separated list of difficulty filters */
  difficulty?: string
}

/** Generic error response structure */
interface GenericErrorResponse {
  error: string
}

/** Categories to exclude from exercise queries */
const EXCLUDED_CATEGORIES: readonly string[] = [
  'Yoga',
  'TRX',
  'Medicine Ball',
  'Machine',
  'Cables',
  'Stretches',
] as const

/** Difficulties to exclude from exercise queries */
const EXCLUDED_DIFFICULTIES: readonly string[] = ['Yoga'] as const

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Builds a MongoDB aggregation pipeline for exercise queries
 * Adds mainMuscle field and applies standard category/difficulty exclusions
 *
 * @param match - Array of MongoDB match conditions to include
 * @returns Complete aggregation pipeline array
 */
export const getQuery = (match: Document[]): Document[] => [
  {
    $addFields: {
      mainMuscle: {
        $arrayElemAt: ['$targets', 0],
      },
    },
  },
  {
    $match: {
      $and: [
        ...match,
        {
          category: {
            $nin: EXCLUDED_CATEGORIES,
          },
        },
        {
          difficulty: {
            $nin: EXCLUDED_DIFFICULTIES,
          },
        },
      ],
    },
  },
]

// ============================================================================
// Router Setup
// ============================================================================

const router: RouterType = Router()

// ============================================================================
// Route Handlers
// ============================================================================

/**
 * POST /exercises
 * Retrieves exercises by their IDs
 *
 * @body ids - Array of exercise IDs to fetch
 * @returns Array of matching exercises
 */
router.post(
  '/',
  async (
    req: Request<
      object,
      Exercise[] | GenericErrorResponse,
      ExercisesByIdsRequestBody
    >,
    res: Response<Exercise[] | GenericErrorResponse>
  ): Promise<Response<Exercise[] | GenericErrorResponse>> => {
    try {
      const { ids } = req.body
      const query: Document[] = getQuery([
        {
          _id: {
            $in: ids.map((e: string) => new ObjectId(e)),
          },
        },
      ])
      const exercises = (await getExercisesByAggregation(query)) as Exercise[]
      return res.status(200).json(exercises)
    } catch (error: unknown) {
      console.error('Error fetching exercises:', error)
      return res.status(500).json({ error: 'Internal server error' })
    }
  }
)

/**
 * GET /exercises
 * Filters and retrieves exercises based on equipment, muscles, and difficulty
 *
 * @query equipment - Comma-separated list of equipment to filter by
 * @query muscles - Comma-separated list of muscle groups to filter by
 * @query difficulty - Comma-separated list of difficulty levels to filter by
 * @returns Array of matching exercises
 */
router.get(
  '/',
  async (
    req: Request<
      object,
      Exercise[] | GenericErrorResponse,
      object,
      ExercisesFilterQueryParams
    >,
    res: Response<Exercise[] | GenericErrorResponse>
  ): Promise<Response<Exercise[] | GenericErrorResponse>> => {
    try {
      const { equipment = '', muscles = '', difficulty = '' } = req.query
      const mappedEquipment: string[] = equipment.split(',').filter(Boolean)
      const mappedMuscles: string[] = muscles.split(',').filter(Boolean)
      const mappedDifficulties: string[] = difficulty.split(',').filter(Boolean)

      const matchConditions: Document[] = [
        ...(mappedMuscles.length
          ? [
              {
                mainMuscle: {
                  $in: mappedMuscles,
                },
              },
            ]
          : []),
        ...(mappedEquipment.length
          ? [
              {
                equipment: {
                  $not: {
                    $elemMatch: {
                      $nin: mappedEquipment,
                    },
                  },
                },
              },
            ]
          : []),
        ...(mappedDifficulties.length
          ? [
              {
                difficulty: {
                  $in: mappedDifficulties,
                },
              },
            ]
          : []),
      ]

      const query: Document[] = getQuery(matchConditions)
      const exercises = (await getExercisesByAggregation(query)) as Exercise[]
      return res.status(200).json(exercises)
    } catch (error: unknown) {
      console.error('Error fetching exercises:', error)
      return res.status(500).json({ error: 'Internal server error' })
    }
  }
)

export default router
