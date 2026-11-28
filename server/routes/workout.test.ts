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
import router from './workout'

// ============================================================================
// Mock Configuration
// ============================================================================

// Mock the db-helper module
vi.mock('../db/db-helper.js', () => ({
  getUserByQuery: vi.fn(),
}))

import { getUserByQuery } from '../db/db-helper.js'

// ============================================================================
// Test Data Factories
// ============================================================================

interface MockExercise {
  _id: string
  id?: string
  title: string
  mainMuscle: string
  completed?: boolean
  sets?: Array<{ reps?: number; weight?: number }>
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced'
  equipment?: string[]
}

interface MockWorkout {
  id: string
  created_at: string
  exercises: MockExercise[]
  user_id?: string
}

interface MockUser {
  _id: string
  email: string
  username?: string
  slug?: string
  workouts: MockWorkout[]
}

const createExercise = (
  overrides: Partial<MockExercise> = {}
): MockExercise => ({
  _id: `exercise-${Math.random().toString(36).slice(2)}`,
  title: 'Push Up',
  mainMuscle: 'Chest',
  completed: false,
  ...overrides,
})

const createWorkout = (overrides: Partial<MockWorkout> = {}): MockWorkout => ({
  id: `workout-${Math.random().toString(36).slice(2)}`,
  created_at: '2025-12-15T10:30:00.000Z',
  exercises: [createExercise()],
  ...overrides,
})

const createUser = (overrides: Partial<MockUser> = {}): MockUser => ({
  _id: `user-${Math.random().toString(36).slice(2)}`,
  email: 'test@example.com',
  username: 'testuser',
  workouts: [createWorkout()],
  ...overrides,
})

// ============================================================================
// Mock Request/Response Helpers
// ============================================================================

interface MockRequestOptions {
  query?: Record<string, string>
  params?: Record<string, string>
  body?: unknown
}

const createMockRequest = (
  options: MockRequestOptions = {}
): Partial<Request> => ({
  query: options.query || {},
  params: options.params || {},
  body: options.body || {},
})

const createMockResponse = (): {
  res: Partial<Response>
  statusMock: Mock
  jsonMock: Mock
  sendMock: Mock
} => {
  const statusMock = vi.fn()
  const jsonMock = vi.fn()
  const sendMock = vi.fn()

  const res: Partial<Response> = {
    status: statusMock.mockReturnThis(),
    json: jsonMock.mockReturnThis(),
    send: sendMock.mockReturnThis(),
  }

  return { res, statusMock, jsonMock, sendMock }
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

describe('Workout Route - GET /', () => {
  let mockGetUserByQuery: Mock
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    mockGetUserByQuery = getUserByQuery as Mock
    mockGetUserByQuery.mockReset()
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.clearAllMocks()
    consoleErrorSpy.mockRestore()
  })

  // --------------------------------------------------------------------------
  // Request Validation Tests
  // --------------------------------------------------------------------------

  describe('Request Validation', () => {
    it('returns 404 with empty body when no id query parameter is provided', async () => {
      const handler = getRouteHandler()
      const req = createMockRequest({ query: {} })
      const { res, statusMock, sendMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(404)
      expect(sendMock).toHaveBeenCalled()
      expect(mockGetUserByQuery).not.toHaveBeenCalled()
    })

    it('returns 404 with empty body when id is empty string', async () => {
      const handler = getRouteHandler()
      const req = createMockRequest({ query: { id: '' } })
      const { res, statusMock, sendMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(404)
      expect(sendMock).toHaveBeenCalled()
    })

    it('calls getUserByQuery with correct workout ID query', async () => {
      const handler = getRouteHandler()
      const workoutId = 'test-workout-123'
      const workout = createWorkout({ id: workoutId })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(mockGetUserByQuery).toHaveBeenCalledWith({
        'workouts.id': workoutId,
      })
    })
  })

  // --------------------------------------------------------------------------
  // Successful Response Tests
  // --------------------------------------------------------------------------

  describe('Successful Responses', () => {
    it('returns 200 with workout data when workout is found', async () => {
      const handler = getRouteHandler()
      const workoutId = 'found-workout-id'
      const workout = createWorkout({ id: workoutId })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
      expect(jsonMock).toHaveBeenCalledWith(workout)
    })

    it('returns correct workout when user has multiple workouts', async () => {
      const handler = getRouteHandler()
      const targetWorkoutId = 'target-workout'
      const workout1 = createWorkout({ id: 'other-workout-1' })
      const workout2 = createWorkout({ id: targetWorkoutId })
      const workout3 = createWorkout({ id: 'other-workout-2' })
      const user = createUser({ workouts: [workout1, workout2, workout3] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: targetWorkoutId } })
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
      expect(jsonMock).toHaveBeenCalledWith(workout2)
    })

    it('returns workout with all exercise data', async () => {
      const handler = getRouteHandler()
      const workoutId = 'workout-with-exercises'
      const exercises = [
        createExercise({
          _id: 'ex-1',
          title: 'Bench Press',
          mainMuscle: 'Chest',
          completed: true,
          sets: [
            { reps: 10, weight: 135 },
            { reps: 8, weight: 155 },
          ],
          difficulty: 'Intermediate',
          equipment: ['barbell', 'bench'],
        }),
        createExercise({
          _id: 'ex-2',
          title: 'Squat',
          mainMuscle: 'Quads',
          completed: false,
        }),
      ]
      const workout = createWorkout({ id: workoutId, exercises })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      const returnedWorkout = jsonMock.mock.calls[0][0]
      expect(returnedWorkout.exercises).toHaveLength(2)
      expect(returnedWorkout.exercises[0].title).toBe('Bench Press')
      expect(returnedWorkout.exercises[0].sets).toHaveLength(2)
      expect(returnedWorkout.exercises[1].title).toBe('Squat')
    })

    it('returns workout with correct created_at timestamp', async () => {
      const handler = getRouteHandler()
      const workoutId = 'timestamped-workout'
      const createdAt = '2025-06-15T14:30:00.000Z'
      const workout = createWorkout({ id: workoutId, created_at: createdAt })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(jsonMock.mock.calls[0][0].created_at).toBe(createdAt)
    })
  })

  // --------------------------------------------------------------------------
  // Error Response Tests - User Not Found
  // --------------------------------------------------------------------------

  describe('Error Responses - User Not Found', () => {
    it('returns 404 with structured error when no user has the workout', async () => {
      const handler = getRouteHandler()
      mockGetUserByQuery.mockResolvedValue([])

      const req = createMockRequest({ query: { id: 'nonexistent-workout' } })
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(404)
      expect(jsonMock).toHaveBeenCalledWith({
        error: {
          message: 'Workout not found',
          details: expect.stringContaining('could not be found'),
        },
      })
    })

    it('returns 404 when getUserByQuery returns empty array', async () => {
      const handler = getRouteHandler()
      mockGetUserByQuery.mockResolvedValue([])

      const req = createMockRequest({ query: { id: 'missing-workout' } })
      const { res, statusMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(404)
    })

    it('returns 500 when getUserByQuery returns undefined (defensive handling)', async () => {
      const handler = getRouteHandler()
      mockGetUserByQuery.mockResolvedValue(undefined)

      const req = createMockRequest({ query: { id: 'undefined-result' } })
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      // When getUserByQuery returns undefined, accessing users[0] throws an error
      // which is caught and returns 500
      expect(statusMock).toHaveBeenCalledWith(500)
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Internal server error' })
    })
  })

  // --------------------------------------------------------------------------
  // Error Response Tests - Workout Not In User's List
  // --------------------------------------------------------------------------

  describe('Error Responses - Workout Not In User List', () => {
    it('returns 404 when workout ID not found in user workouts array', async () => {
      const handler = getRouteHandler()
      const workout = createWorkout({ id: 'different-workout-id' })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: 'requested-workout-id' } })
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(404)
      expect(jsonMock).toHaveBeenCalledWith({
        error: {
          message: 'Workout not found',
          details: expect.stringContaining("user's workout list"),
        },
      })
    })

    it('returns 404 when user has empty workouts array', async () => {
      const handler = getRouteHandler()
      const user = createUser({ workouts: [] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: 'any-workout-id' } })
      const { res, statusMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(404)
    })
  })

  // --------------------------------------------------------------------------
  // Internal Server Error Tests
  // --------------------------------------------------------------------------

  describe('Internal Server Error Handling', () => {
    it('returns 500 when database query throws an error', async () => {
      const handler = getRouteHandler()
      mockGetUserByQuery.mockRejectedValue(
        new Error('Database connection failed')
      )

      const req = createMockRequest({ query: { id: 'valid-id' } })
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(500)
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Internal server error' })
    })

    it('logs error to console when database query fails', async () => {
      const handler = getRouteHandler()
      const dbError = new Error('MongoDB timeout')
      mockGetUserByQuery.mockRejectedValue(dbError)

      const req = createMockRequest({ query: { id: 'valid-id' } })
      const { res } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error fetching workout:',
        dbError
      )
    })

    it('returns 500 for unexpected error types', async () => {
      const handler = getRouteHandler()
      mockGetUserByQuery.mockRejectedValue('String error')

      const req = createMockRequest({ query: { id: 'valid-id' } })
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(500)
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Internal server error' })
    })

    it('handles null rejection gracefully', async () => {
      const handler = getRouteHandler()
      mockGetUserByQuery.mockRejectedValue(null)

      const req = createMockRequest({ query: { id: 'valid-id' } })
      const { res, statusMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(500)
    })
  })

  // --------------------------------------------------------------------------
  // Data Structure Validation Tests
  // --------------------------------------------------------------------------

  describe('Response Data Structure', () => {
    it('returns workout with all required fields', async () => {
      const handler = getRouteHandler()
      const workoutId = 'complete-workout'
      const workout = createWorkout({
        id: workoutId,
        created_at: '2025-01-15T08:00:00.000Z',
        exercises: [createExercise()],
      })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      const returnedWorkout = jsonMock.mock.calls[0][0]
      expect(returnedWorkout).toHaveProperty('id')
      expect(returnedWorkout).toHaveProperty('created_at')
      expect(returnedWorkout).toHaveProperty('exercises')
    })

    it('returns exercises with exercise-specific fields', async () => {
      const handler = getRouteHandler()
      const workoutId = 'detailed-workout'
      const exercise = createExercise({
        _id: 'detailed-exercise',
        title: 'Deadlift',
        mainMuscle: 'Lower back',
        completed: true,
        sets: [{ reps: 5, weight: 225 }],
        difficulty: 'Advanced',
        equipment: ['barbell'],
      })
      const workout = createWorkout({ id: workoutId, exercises: [exercise] })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      const returnedExercise = jsonMock.mock.calls[0][0].exercises[0]
      expect(returnedExercise._id).toBe('detailed-exercise')
      expect(returnedExercise.title).toBe('Deadlift')
      expect(returnedExercise.mainMuscle).toBe('Lower back')
      expect(returnedExercise.completed).toBe(true)
      expect(returnedExercise.difficulty).toBe('Advanced')
      expect(returnedExercise.equipment).toContain('barbell')
    })

    it('returns sets with reps and weight data', async () => {
      const handler = getRouteHandler()
      const workoutId = 'workout-with-sets'
      const sets = [
        { reps: 12, weight: 100 },
        { reps: 10, weight: 110 },
        { reps: 8, weight: 120 },
      ]
      const exercise = createExercise({ sets })
      const workout = createWorkout({ id: workoutId, exercises: [exercise] })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      const returnedSets = jsonMock.mock.calls[0][0].exercises[0].sets
      expect(returnedSets).toHaveLength(3)
      expect(returnedSets[0]).toEqual({ reps: 12, weight: 100 })
      expect(returnedSets[2]).toEqual({ reps: 8, weight: 120 })
    })
  })

  // --------------------------------------------------------------------------
  // Edge Cases and Boundary Tests
  // --------------------------------------------------------------------------

  describe('Edge Cases', () => {
    it('handles workout ID with special characters', async () => {
      const handler = getRouteHandler()
      const workoutId = 'workout-with-special-chars-123_abc'
      const workout = createWorkout({ id: workoutId })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
      expect(jsonMock.mock.calls[0][0].id).toBe(workoutId)
    })

    it('handles UUID-format workout IDs', async () => {
      const handler = getRouteHandler()
      const workoutId = '550e8400-e29b-41d4-a716-446655440000'
      const workout = createWorkout({ id: workoutId })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, statusMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
    })

    it('handles very long workout IDs', async () => {
      const handler = getRouteHandler()
      const workoutId = 'a'.repeat(100)
      const workout = createWorkout({ id: workoutId })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, statusMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
    })

    it('handles workout with no exercises', async () => {
      const handler = getRouteHandler()
      const workoutId = 'empty-workout'
      const workout = createWorkout({ id: workoutId, exercises: [] })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
      expect(jsonMock.mock.calls[0][0].exercises).toEqual([])
    })

    it('handles workout with many exercises', async () => {
      const handler = getRouteHandler()
      const workoutId = 'large-workout'
      const exercises = Array.from({ length: 50 }, (_, i) =>
        createExercise({ _id: `exercise-${i}`, title: `Exercise ${i}` })
      )
      const workout = createWorkout({ id: workoutId, exercises })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(jsonMock.mock.calls[0][0].exercises).toHaveLength(50)
    })

    it('handles exercise with optional fields undefined', async () => {
      const handler = getRouteHandler()
      const workoutId = 'minimal-workout'
      const exercise: MockExercise = {
        _id: 'min-exercise',
        title: 'Basic Exercise',
        mainMuscle: 'Chest',
      }
      const workout = createWorkout({ id: workoutId, exercises: [exercise] })
      const user = createUser({ workouts: [workout] })

      mockGetUserByQuery.mockResolvedValue([user])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, statusMock, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      expect(statusMock).toHaveBeenCalledWith(200)
      const returnedExercise = jsonMock.mock.calls[0][0].exercises[0]
      expect(returnedExercise.completed).toBeUndefined()
      expect(returnedExercise.sets).toBeUndefined()
    })

    it('handles multiple users returned from query (uses first user)', async () => {
      const handler = getRouteHandler()
      const workoutId = 'shared-workout-id'
      const workout1 = createWorkout({
        id: workoutId,
        created_at: '2025-01-01T00:00:00.000Z',
      })
      const workout2 = createWorkout({
        id: workoutId,
        created_at: '2025-02-01T00:00:00.000Z',
      })
      const user1 = createUser({ _id: 'user-1', workouts: [workout1] })
      const user2 = createUser({ _id: 'user-2', workouts: [workout2] })

      mockGetUserByQuery.mockResolvedValue([user1, user2])

      const req = createMockRequest({ query: { id: workoutId } })
      const { res, jsonMock } = createMockResponse()

      await handler(req as Request, res as Response)

      // Should return the workout from the first user
      expect(jsonMock.mock.calls[0][0].created_at).toBe(
        '2025-01-01T00:00:00.000Z'
      )
    })
  })

  // --------------------------------------------------------------------------
  // Difficulty Level Tests
  // --------------------------------------------------------------------------

  describe('Exercise Difficulty Levels', () => {
    it.each(['Beginner', 'Intermediate', 'Advanced'] as const)(
      'handles exercise with %s difficulty',
      async (difficulty) => {
        const handler = getRouteHandler()
        const workoutId = `${difficulty.toLowerCase()}-workout`
        const exercise = createExercise({ difficulty })
        const workout = createWorkout({ id: workoutId, exercises: [exercise] })
        const user = createUser({ workouts: [workout] })

        mockGetUserByQuery.mockResolvedValue([user])

        const req = createMockRequest({ query: { id: workoutId } })
        const { res, jsonMock } = createMockResponse()

        await handler(req as Request, res as Response)

        expect(jsonMock.mock.calls[0][0].exercises[0].difficulty).toBe(
          difficulty
        )
      }
    )
  })

  // --------------------------------------------------------------------------
  // Router Configuration Tests
  // --------------------------------------------------------------------------

  describe('Router Configuration', () => {
    it('exports a valid Express router', () => {
      expect(router).toBeDefined()
      expect(typeof router.get).toBe('function')
      expect(typeof router.post).toBe('function')
    })

    it('has GET / route registered', () => {
      const handler = getRouteHandler()
      expect(handler).toBeDefined()
      expect(typeof handler).toBe('function')
    })
  })
})
