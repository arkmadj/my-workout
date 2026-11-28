import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  type Mock,
} from 'vitest'
import { Request, Response } from 'express'
import router from './muscles'

// ============================================================================
// Mock Configuration
// ============================================================================

// Mock the db-helper module
vi.mock('../db/db-helper.js', () => ({
  getExercisesByAggregation: vi.fn(),
}))

import { getExercisesByAggregation } from '../db/db-helper.js'

// ============================================================================
// Type Definitions
// ============================================================================

interface MockMuscleResponse {
  _id: string
  count: number
  beginner: number
  intermediate: number
  advanced: number
}

// ============================================================================
// Test Data Factories
// ============================================================================

const createMuscleResponse = (
  overrides: Partial<MockMuscleResponse> = {}
): MockMuscleResponse => ({
  _id: 'Chest',
  count: 10,
  beginner: 3,
  intermediate: 4,
  advanced: 3,
  ...overrides,
})

// ============================================================================
// Mock Request/Response Helpers
// ============================================================================

interface MockRequestOptions {
  query?: Record<string, string>
}

const createMockRequest = (
  options: MockRequestOptions = {}
): Partial<Request> => ({
  query: options.query || {},
})

const createMockResponse = (): {
  res: Partial<Response>
  statusMock: Mock
  jsonMock: Mock
} => {
  const statusMock = vi.fn()
  const jsonMock = vi.fn()

  const res: Partial<Response> = {
    status: statusMock.mockReturnThis(),
    json: jsonMock.mockReturnThis(),
  }

  return { res, statusMock, jsonMock }
}

// Helper to get the route handler
type RouteHandler = (req: Request, res: Response) => Promise<void> | void

const getRouteHandler = (): RouteHandler => {
  const layer = router.stack.find((layer) => {
    const route = layer.route as
      | { path?: string; methods?: Record<string, boolean> }
      | undefined
    return route?.path === '/' && route.methods?.get
  })
  const handle = layer?.route?.stack?.[0]?.handle
  if (!handle) throw new Error('GET / route handler not found')
  return handle as unknown as RouteHandler
}

// ============================================================================
// Tests
// ============================================================================

describe('Muscles Route - GET /', () => {
  let mockGetExercisesByAggregation: Mock
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    mockGetExercisesByAggregation = getExercisesByAggregation as Mock
    mockGetExercisesByAggregation.mockReset()
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.clearAllMocks()
    consoleErrorSpy.mockRestore()
  })

  // --------------------------------------------------------------------------
  // Router Configuration Tests
  // --------------------------------------------------------------------------

  describe('Router Configuration', () => {
    it('exports a valid Express router', () => {
      expect(router).toBeDefined()
      expect(typeof router.get).toBe('function')
    })

    it('has GET / route registered', () => {
      const handler = getRouteHandler()
      expect(handler).toBeDefined()
      expect(typeof handler).toBe('function')
    })
  })

  // --------------------------------------------------------------------------
  // Request Handling Tests
  // --------------------------------------------------------------------------

  describe('Request Handling', () => {
    it('handles request without equipment query parameter', async () => {
      const handler = getRouteHandler()
      const muscles = [createMuscleResponse()]
      mockGetExercisesByAggregation.mockResolvedValue(muscles)

      const req = createMockRequest({ query: {} })
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
      expect(jsonMock).toHaveBeenCalledWith(muscles)
    })

    it('handles request with empty equipment query parameter', async () => {
      const handler = getRouteHandler()
      const muscles = [createMuscleResponse()]
      mockGetExercisesByAggregation.mockResolvedValue(muscles)

      const req = createMockRequest({ query: { equipment: '' } })
      const { res, statusMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
    })

    it('handles request with single equipment filter', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockResolvedValue([])

      const req = createMockRequest({ query: { equipment: 'Dumbbell' } })
      const { res } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(mockGetExercisesByAggregation).toHaveBeenCalledTimes(1)
      const query = mockGetExercisesByAggregation.mock.calls[0][0]
      // Verify the equipment filter is applied in the aggregation query
      expect(query[1].$match.$and[0].equipment.$not.$elemMatch.$nin).toContain(
        'Dumbbell'
      )
    })

    it('handles request with multiple equipment filters', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockResolvedValue([])

      const req = createMockRequest({
        query: { equipment: 'Dumbbell,Barbell,Kettlebell' },
      })
      const { res } = createMockResponse()

      await handler(req as Request, res as Response)

      const query = mockGetExercisesByAggregation.mock.calls[0][0]
      const equipmentFilter =
        query[1].$match.$and[0].equipment.$not.$elemMatch.$nin
      expect(equipmentFilter).toContain('Dumbbell')
      expect(equipmentFilter).toContain('Barbell')
      expect(equipmentFilter).toContain('Kettlebell')
    })

    it('filters out empty strings from equipment list', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockResolvedValue([])

      const req = createMockRequest({
        query: { equipment: 'Dumbbell,,Barbell,' },
      })
      const { res } = createMockResponse()

      await handler(req as Request, res as Response)

      const query = mockGetExercisesByAggregation.mock.calls[0][0]
      const equipmentFilter =
        query[1].$match.$and[0].equipment.$not.$elemMatch.$nin
      expect(equipmentFilter).toContain('Dumbbell')
      expect(equipmentFilter).toContain('Barbell')
      expect(equipmentFilter).not.toContain('')
    })
  })

  // --------------------------------------------------------------------------
  // Successful Response Tests
  // --------------------------------------------------------------------------

  describe('Successful Responses', () => {
    it('returns 200 with muscle data array', async () => {
      const handler = getRouteHandler()
      const muscles = [
        createMuscleResponse({ _id: 'Chest', count: 10 }),
        createMuscleResponse({ _id: 'Biceps', count: 8 }),
      ]
      mockGetExercisesByAggregation.mockResolvedValue(muscles)

      const req = createMockRequest()
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
      expect(jsonMock).toHaveBeenCalledWith(muscles)
    })

    it('returns empty array when no muscles match criteria', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockResolvedValue([])

      const req = createMockRequest()
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
      expect(jsonMock).toHaveBeenCalledWith([])
    })

    it('returns all muscle groups when available', async () => {
      const handler = getRouteHandler()
      const allMuscles = [
        createMuscleResponse({ _id: 'Chest' }),
        createMuscleResponse({ _id: 'Biceps' }),
        createMuscleResponse({ _id: 'Triceps' }),
        createMuscleResponse({ _id: 'Shoulders' }),
        createMuscleResponse({ _id: 'Lats' }),
        createMuscleResponse({ _id: 'Traps' }),
        createMuscleResponse({ _id: 'Abs' }),
        createMuscleResponse({ _id: 'Quads' }),
        createMuscleResponse({ _id: 'Hamstrings' }),
        createMuscleResponse({ _id: 'Glutes' }),
        createMuscleResponse({ _id: 'Calves' }),
      ]
      mockGetExercisesByAggregation.mockResolvedValue(allMuscles)

      const req = createMockRequest()
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(jsonMock.mock.calls[0][0]).toHaveLength(11)
    })
  })

  // --------------------------------------------------------------------------
  // Response Structure Tests
  // --------------------------------------------------------------------------

  describe('Response Data Structure', () => {
    it('returns muscles with all required fields', async () => {
      const handler = getRouteHandler()
      const muscle = createMuscleResponse({
        _id: 'Chest',
        count: 15,
        beginner: 5,
        intermediate: 6,
        advanced: 4,
      })
      mockGetExercisesByAggregation.mockResolvedValue([muscle])

      const req = createMockRequest()
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      const returnedMuscle = jsonMock.mock.calls[0][0][0]
      expect(returnedMuscle).toHaveProperty('_id')
      expect(returnedMuscle).toHaveProperty('count')
      expect(returnedMuscle).toHaveProperty('beginner')
      expect(returnedMuscle).toHaveProperty('intermediate')
      expect(returnedMuscle).toHaveProperty('advanced')
    })

    it('returns correct difficulty counts that sum to total', async () => {
      const handler = getRouteHandler()
      const muscle = createMuscleResponse({
        _id: 'Biceps',
        count: 12,
        beginner: 4,
        intermediate: 5,
        advanced: 3,
      })
      mockGetExercisesByAggregation.mockResolvedValue([muscle])

      const req = createMockRequest()
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      const returnedMuscle = jsonMock.mock.calls[0][0][0]
      expect(
        returnedMuscle.beginner +
          returnedMuscle.intermediate +
          returnedMuscle.advanced
      ).toBe(returnedMuscle.count)
    })

    it('handles muscles with zero exercises for some difficulty levels', async () => {
      const handler = getRouteHandler()
      const muscle = createMuscleResponse({
        _id: 'Neck',
        count: 5,
        beginner: 5,
        intermediate: 0,
        advanced: 0,
      })
      mockGetExercisesByAggregation.mockResolvedValue([muscle])

      const req = createMockRequest()
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      const returnedMuscle = jsonMock.mock.calls[0][0][0]
      expect(returnedMuscle.intermediate).toBe(0)
      expect(returnedMuscle.advanced).toBe(0)
    })
  })

  // --------------------------------------------------------------------------
  // Internal Server Error Tests
  // --------------------------------------------------------------------------

  describe('Internal Server Error Handling', () => {
    it('returns 500 when database query throws an error', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockRejectedValue(
        new Error('Database connection failed')
      )

      const req = createMockRequest()
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(500)
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Internal server error' })
    })

    it('logs error to console when database query fails', async () => {
      const handler = getRouteHandler()
      const dbError = new Error('MongoDB timeout')
      mockGetExercisesByAggregation.mockRejectedValue(dbError)

      const req = createMockRequest()
      const { res } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error fetching muscles:',
        dbError
      )
    })

    it('returns 500 for unexpected error types', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockRejectedValue('String error')

      const req = createMockRequest()
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(500)
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Internal server error' })
    })

    it('handles null rejection gracefully', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockRejectedValue(null)

      const req = createMockRequest()
      const { res, statusMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(500)
    })
  })

  // --------------------------------------------------------------------------
  // Aggregation Query Structure Tests
  // --------------------------------------------------------------------------

  describe('Aggregation Query Structure', () => {
    it('includes $addFields stage to extract main muscle', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockResolvedValue([])

      const req = createMockRequest()
      const { res } = createMockResponse()

      await handler(req as Request, res as Response)

      const query = mockGetExercisesByAggregation.mock.calls[0][0]
      expect(query[0].$addFields.mainMuscle.$arrayElemAt).toEqual([
        '$targets',
        0,
      ])
    })

    it('excludes Yoga, TRX, Medicine Ball, Machine, Cables, Stretches categories', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockResolvedValue([])

      const req = createMockRequest()
      const { res } = createMockResponse()

      await handler(req as Request, res as Response)

      const query = mockGetExercisesByAggregation.mock.calls[0][0]
      const categoryFilter = query[1].$match.$and[1].category.$nin
      expect(categoryFilter).toContain('Yoga')
      expect(categoryFilter).toContain('TRX')
      expect(categoryFilter).toContain('Medicine Ball')
      expect(categoryFilter).toContain('Machine')
      expect(categoryFilter).toContain('Cables')
      expect(categoryFilter).toContain('Stretches')
    })

    it('excludes Yoga difficulty', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockResolvedValue([])

      const req = createMockRequest()
      const { res } = createMockResponse()

      await handler(req as Request, res as Response)

      const query = mockGetExercisesByAggregation.mock.calls[0][0]
      const difficultyFilter = query[1].$match.$and[2].difficulty.$nin
      expect(difficultyFilter).toContain('Yoga')
    })

    it('includes $group stage to aggregate by main muscle', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockResolvedValue([])

      const req = createMockRequest()
      const { res } = createMockResponse()

      await handler(req as Request, res as Response)

      const query = mockGetExercisesByAggregation.mock.calls[0][0]
      const groupStage = query[3].$group
      expect(groupStage._id).toBe('$mainMuscle')
      expect(groupStage.count.$sum).toBe(1)
      expect(groupStage.beginner.$sum).toBe('$isBeginner')
      expect(groupStage.intermediate.$sum).toBe('$isIntermediate')
      expect(groupStage.advanced.$sum).toBe('$isAdvanced')
    })

    it('includes $project stage with difficulty conditions', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockResolvedValue([])

      const req = createMockRequest()
      const { res } = createMockResponse()

      await handler(req as Request, res as Response)

      const query = mockGetExercisesByAggregation.mock.calls[0][0]
      const projectStage = query[2].$project
      expect(projectStage.isBeginner.$cond[0].$eq).toEqual([
        '$difficulty',
        'Beginner',
      ])
      expect(projectStage.isIntermediate.$cond[0].$eq).toEqual([
        '$difficulty',
        'Intermediate',
      ])
      expect(projectStage.isAdvanced.$cond[0].$eq).toEqual([
        '$difficulty',
        'Advanced',
      ])
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases and Boundary Tests
  // --------------------------------------------------------------------------

  describe('Edge Cases', () => {
    it('handles equipment with special characters', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockResolvedValue([])

      const req = createMockRequest({
        query: { equipment: 'Pull-up Bar,Ab Roller' },
      })
      const { res, statusMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
      const query = mockGetExercisesByAggregation.mock.calls[0][0]
      const equipmentFilter =
        query[1].$match.$and[0].equipment.$not.$elemMatch.$nin
      expect(equipmentFilter).toContain('Pull-up Bar')
      expect(equipmentFilter).toContain('Ab Roller')
    })

    it('handles very long equipment list', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockResolvedValue([])

      const manyEquipment = Array.from(
        { length: 50 },
        (_, i) => `Equipment${i}`
      ).join(',')
      const req = createMockRequest({ query: { equipment: manyEquipment } })
      const { res, statusMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
      const query = mockGetExercisesByAggregation.mock.calls[0][0]
      const equipmentFilter =
        query[1].$match.$and[0].equipment.$not.$elemMatch.$nin
      expect(equipmentFilter).toHaveLength(50)
    })

    it('handles whitespace in equipment names', async () => {
      const handler = getRouteHandler()
      mockGetExercisesByAggregation.mockResolvedValue([])

      const req = createMockRequest({
        query: { equipment: ' Dumbbell , Barbell ' },
      })
      const { res } = createMockResponse()

      await handler(req as Request, res as Response)

      const query = mockGetExercisesByAggregation.mock.calls[0][0]
      const equipmentFilter =
        query[1].$match.$and[0].equipment.$not.$elemMatch.$nin
      // Note: whitespace is preserved in the current implementation
      expect(equipmentFilter).toContain(' Dumbbell ')
      expect(equipmentFilter).toContain(' Barbell ')
    })

    it('returns muscles with high exercise counts', async () => {
      const handler = getRouteHandler()
      const muscle = createMuscleResponse({
        _id: 'Chest',
        count: 1000,
        beginner: 300,
        intermediate: 400,
        advanced: 300,
      })
      mockGetExercisesByAggregation.mockResolvedValue([muscle])

      const req = createMockRequest()
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      const returnedMuscle = jsonMock.mock.calls[0][0][0]
      expect(returnedMuscle.count).toBe(1000)
    })
  })

  // --------------------------------------------------------------------------
  // Muscle ID Validation Tests
  // --------------------------------------------------------------------------

  describe('Muscle ID Values', () => {
    it.each([
      'Chest',
      'Biceps',
      'Triceps',
      'Forearms',
      'Traps',
      'Lats',
      'Shoulders',
      'Abs',
      'Obliques',
      'Glutes',
      'Quads',
      'Hamstrings',
      'Calves',
      'Neck',
      'Lower back',
    ])('handles muscle group %s correctly', async (muscleId) => {
      const handler = getRouteHandler()
      const muscle = createMuscleResponse({ _id: muscleId })
      mockGetExercisesByAggregation.mockResolvedValue([muscle])

      const req = createMockRequest()
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(jsonMock.mock.calls[0][0][0]._id).toBe(muscleId)
    })
  })

  // --------------------------------------------------------------------------
  // Concurrent Request Handling Tests
  // --------------------------------------------------------------------------

  describe('Concurrent Requests', () => {
    it('handles multiple simultaneous requests independently', async () => {
      const handler = getRouteHandler()

      const muscles1 = [createMuscleResponse({ _id: 'Chest', count: 10 })]
      const muscles2 = [createMuscleResponse({ _id: 'Biceps', count: 8 })]

      mockGetExercisesByAggregation
        .mockResolvedValueOnce(muscles1)
        .mockResolvedValueOnce(muscles2)

      const req1 = createMockRequest({ query: { equipment: 'Dumbbell' } })
      const req2 = createMockRequest({ query: { equipment: 'Barbell' } })
      const { res: res1, jsonMock: jsonMock1 } = createMockResponse()
      const { res: res2, jsonMock: jsonMock2 } = createMockResponse()

      await Promise.all([
        handler(req1 as Request, res1 as Response),
        handler(req2 as Request, res2 as Response),
      ])

      expect(jsonMock1).toHaveBeenCalledWith(muscles1)
      expect(jsonMock2).toHaveBeenCalledWith(muscles2)
    })
  })
})
