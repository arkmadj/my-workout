import express from 'express'
import type { Request, Response, Router as RouterType } from 'express'
import { getExercisesByAggregation } from '../db/db-helper.js'
import type { Document } from 'mongodb'
const Router = express.Router

// ============================================================================
// Type Definitions
// ============================================================================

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

/** Query parameters for the GET /muscles endpoint */
interface MusclesQueryParams {
  /** Comma-separated list of equipment filters */
  equipment?: string
}

/** Response structure for muscle data with exercise counts */
interface MuscleApiResponse {
  /** Muscle group identifier */
  _id: MuscleId
  /** Total count of exercises for this muscle */
  count: number
  /** Number of beginner exercises */
  beginner: number
  /** Number of intermediate exercises */
  intermediate: number
  /** Number of advanced exercises */
  advanced: number
}

/** Generic error response structure */
interface GenericErrorResponse {
  error: string
}

/** Categories to exclude from muscle queries */
const EXCLUDED_CATEGORIES: readonly string[] = [
  'Yoga',
  'TRX',
  'Medicine Ball',
  'Machine',
  'Cables',
  'Stretches',
] as const

/** Difficulties to exclude from muscle queries */
const EXCLUDED_DIFFICULTIES: readonly string[] = ['Yoga'] as const

// ============================================================================
// Router Setup
// ============================================================================

const router: RouterType = Router()

// ============================================================================
// Route Handlers
// ============================================================================

/**
 * GET /muscles
 * Retrieves muscle groups with exercise counts filtered by equipment
 *
 * @query equipment - Comma-separated list of equipment to filter by
 * @returns Array of muscle data with exercise counts per difficulty level
 */
router.get(
  '/',
  async (
    req: Request<
      object,
      MuscleApiResponse[] | GenericErrorResponse,
      object,
      MusclesQueryParams
    >,
    res: Response<MuscleApiResponse[] | GenericErrorResponse>
  ): Promise<Response<MuscleApiResponse[] | GenericErrorResponse>> => {
    try {
      const { equipment = '' } = req.query
      const mappedEquipment: string[] = equipment.split(',').filter(Boolean)

      const query: Document[] = [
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
              {
                equipment: {
                  $not: {
                    $elemMatch: {
                      $nin: mappedEquipment,
                    },
                  },
                },
              },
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
        {
          $project: {
            item: 1,
            mainMuscle: 1,
            isBeginner: {
              $cond: [{ $eq: ['$difficulty', 'Beginner'] }, 1, 0],
            },
            isIntermediate: {
              $cond: [{ $eq: ['$difficulty', 'Intermediate'] }, 1, 0],
            },
            isAdvanced: {
              $cond: [{ $eq: ['$difficulty', 'Advanced'] }, 1, 0],
            },
          },
        },
        {
          $group: {
            _id: '$mainMuscle',
            count: { $sum: 1 },
            beginner: { $sum: '$isBeginner' },
            intermediate: { $sum: '$isIntermediate' },
            advanced: { $sum: '$isAdvanced' },
          },
        },
      ]

      const muscles = (await getExercisesByAggregation(
        query
      )) as MuscleApiResponse[]
      return res.status(200).json(muscles)
    } catch (error: unknown) {
      console.error('Error fetching muscles:', error)
      return res.status(500).json({ error: 'Internal server error' })
    }
  }
)

export default router
