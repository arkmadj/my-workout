import type { ReactElement } from 'react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Group, Button, Stepper, Divider, Text } from '@/components/ui'
import { v4 as uuidv4 } from 'uuid'

import Equipment from '@/features/workout/components/Equipment/Equipment.tsx'
import Muscles from '@/features/workout/components/Muscles/Muscles.tsx'
import Exercises from '@/features/workout/components/Exercises/Exercises'
import Workout from '@/features/workout/components/Workout/Workout.tsx'
import Layout, { type LayoutError } from '@/components/layout/Layout/Layout.tsx'
import WorkoutTemplates from '@/features/workout/components/WorkoutTemplates'
import useAccount from '@/hooks/useAccount.ts'
import useWorkout from '@/features/workout/hooks/useWorkout'
import type { User, AccountData, SetAccountFn } from '@/types/profile.types'
import type { WorkoutTemplate } from '@/features/workout/constants/workoutTemplates'
import type { EquipmentId } from '@/features/workout/components/Equipment/Equipment.tsx'
import type {
  DifficultyLevel,
  Exercise as MuscleExercise,
} from '@/features/workout/components/Muscles/Muscles.tsx'
import type { WorkoutApiResponse } from '@/lib/queries'

// ============================================================================
// Type Definitions
// ============================================================================

/** Exercise data from the API */
interface ExerciseApiResponse {
  _id: string
  title?: string
  mainMuscle?: string
  difficulty?: DifficultyLevel
  equipment?: string[]
  videos?: string[]
  steps?: string[]
  [key: string]: unknown
}

/** Workout exercise with additional fields */
interface WorkoutExercise {
  _id: string
  id?: string
  title?: string
  completed?: boolean
  sets?: string[]
  [key: string]: unknown
}

/** Progress update parameters */
interface ProgressUpdate {
  index: number
  sets: string[]
}

/** User workout structure */
interface UserWorkout {
  id: string
  created_at: string
  exercises: WorkoutExercise[]
}

/** Extended user type for Home page */
interface HomeUser extends Omit<User, 'workouts'> {
  workouts?: UserWorkout[]
}

// ============================================================================
// API Fetchers
// ============================================================================

/**
 * Fetches exercises from the API based on query parameters
 * @param query - Query string with equipment, muscles, and difficulty filters
 * @returns Promise resolving to array of exercises
 */
const fetchExercises = (query: string): Promise<ExerciseApiResponse[]> =>
  query
    ? fetch(`/api/exercises${query}`).then(
        (res) => res.json() as Promise<ExerciseApiResponse[]>
      )
    : Promise.resolve([])

// ============================================================================
// Component
// ============================================================================

/**
 * Home page component that provides a multi-step workout builder.
 *
 * Features:
 * - Workout templates for quick start
 * - Equipment selection step
 * - Muscle group selection step
 * - Exercise customization step
 * - Active workout tracking
 * - Support for repeating and sharing workouts
 *
 * @returns The rendered Home page
 */
export default function Home(): ReactElement {
  // Router hooks
  const [searchParams] = useSearchParams()

  // User account state
  const [account = {} as AccountData, setAccount] = useAccount()
  const { data: user = {} as HomeUser } = account as {
    data?: HomeUser
    isLoading?: boolean
  }

  // Derive equipment from user data
  const equipment: EquipmentId[] = (user.equipment || []) as EquipmentId[]

  // Handle repeat workout from URL params
  const repeatWorkoutId: string | null = searchParams.get('repeat_id')
  const repeatWorkout: UserWorkout | undefined = (user.workouts || []).find(
    (w: UserWorkout): boolean => w.id === repeatWorkoutId
  )

  // Handle shared workout from URL params
  const shareWorkoutId: string | null = searchParams.get('share_id')
  const { data: shareWorkout, isLoading } = useWorkout(
    shareWorkoutId ?? undefined
  )

  // Stepper state
  const [active, setActive] = useState<number>(0)

  // Workout configuration state
  const [difficulties, setDifficulties] = useState<DifficultyLevel[]>([])
  const [error, setError] = useState<LayoutError | null>(null)
  const [showTemplates, setShowTemplates] = useState<boolean>(true)
  const [muscles, setMuscles] = useState<string[]>([])
  const [workout, setWorkout] = useState<MuscleExercise[]>([])

  /**
   * Advances to the next step and saves workout on step 2
   */
  const nextStep = (): void => {
    if (active === 2) {
      saveWorkout()
    }
    setActive((current: number): number =>
      current < 3 ? current + 1 : current
    )
  }

  /**
   * Returns to the previous step
   */
  const prevStep = (): void => {
    setActive((current: number): number =>
      current > 0 ? current - 1 : current
    )
  }

  /**
   * Saves the current workout to user data
   */
  const saveWorkout = (): void => {
    const newWorkout = {
      exercises: workout.map((e: MuscleExercise) => ({
        id: e._id,
        completed: false,
      })),
      created_at: new Date().toISOString(),
      id: uuidv4(),
    }
    const workouts = [...(user.workouts || []), newWorkout]
    ;(setAccount as SetAccountFn)({ ...user, workouts } as User)
  }

  /**
   * Updates workout progress for the current exercise
   * @param update - Object containing exercise index and set values
   */
  const updateProgress = ({ index, sets }: ProgressUpdate): void => {
    const sortedWorkouts = (user.workouts || []).sort(
      (a: UserWorkout, b: UserWorkout): number =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    const userWorkout: UserWorkout | undefined = sortedWorkouts[0]

    if (!userWorkout) return

    const hasFinished: boolean = index === userWorkout.exercises.length - 1
    const updateExercise: WorkoutExercise = {
      ...userWorkout.exercises[index],
      sets: [...sets.slice(0, 3)],
      completed:
        hasFinished ||
        sets.some((s: string): boolean => Boolean(s && s.length)),
    }
    const updatedExercises: WorkoutExercise[] = [
      ...userWorkout.exercises.slice(0, index),
      updateExercise,
      ...userWorkout.exercises.slice(index + 1),
    ]
    const updatedWorkout: UserWorkout = {
      ...userWorkout,
      exercises: updatedExercises,
    }
    const workouts: UserWorkout[] = [
      ...(user.workouts || []).slice(0, (user.workouts || []).length - 1),
      updatedWorkout,
    ]
    ;(setAccount as SetAccountFn)({ ...user, workouts } as User)
  }

  /**
   * Updates user's equipment selection
   * @param newEquipment - Array of selected equipment IDs
   */
  const updateEquipment = (newEquipment: EquipmentId[]): void => {
    ;(setAccount as SetAccountFn)({ ...user, equipment: newEquipment } as User)
  }

  /**
   * Handles clicking on a stepper step to navigate backwards
   * @param stepIndex - Index of the step to jump to
   */
  const jumpToStep = (stepIndex: number): void => {
    if (stepIndex < active) {
      setActive(stepIndex)
    }
  }

  /**
   * Handles template selection to populate workout configuration
   * @param template - Selected workout template
   */
  const handleTemplateSelect = async (
    template: WorkoutTemplate
  ): Promise<void> => {
    try {
      // Set muscles and difficulties from template
      setMuscles(template.muscles)
      setDifficulties(template.difficulty)

      // Fetch exercises based on template configuration
      const sortedEquipments: string = [...template.equipment].sort().join(',')
      const sortedMuscles: string = [...template.muscles].sort().join(',')
      const sortedDifficulties: string = [...template.difficulty]
        .sort()
        .join(',')
      const query = `?equipment=${sortedEquipments}&muscles=${sortedMuscles}&difficulty=${sortedDifficulties}`

      const exercises: ExerciseApiResponse[] = await fetchExercises(query)

      if (exercises && exercises.length > 0) {
        // Select exercises - aim for around 6 exercises distributed across muscle groups
        const defaultCount: number =
          Math.round(6 / template.muscles.length) || 1
        const selectedExercises: MuscleExercise[] = []

        template.muscles.forEach((muscle: string): void => {
          const muscleExercises: ExerciseApiResponse[] = exercises.filter(
            (e: ExerciseApiResponse): boolean => e.mainMuscle === muscle
          )
          const count: number = Math.min(defaultCount, muscleExercises.length)

          for (let i = 0; i < count; i++) {
            if (muscleExercises[i]) {
              selectedExercises.push(
                muscleExercises[i] as unknown as MuscleExercise
              )
            }
          }
        })

        setWorkout(selectedExercises)
        setShowTemplates(false)
        setActive(2) // Jump to exercises step
      }
    } catch (err) {
      console.error('Error loading template:', err)
      setError({
        message: 'Failed to load workout template',
        details: 'Please try again',
      })
    }
  }

  // Effect: Handle repeat workout from URL params
  useEffect((): void => {
    if (repeatWorkout && repeatWorkout.exercises) {
      setWorkout(repeatWorkout.exercises as unknown as MuscleExercise[])
      setActive(2)
      setShowTemplates(false)
    }
  }, [repeatWorkout])

  // Effect: Handle shared workout from URL params
  useEffect((): void => {
    const workoutData = shareWorkout as
      | (WorkoutApiResponse & { exercises?: unknown[]; error?: LayoutError })
      | null
      | undefined
    if (workoutData && workoutData.exercises && !workoutData.error) {
      setWorkout(workoutData.exercises as MuscleExercise[])
      setActive(2)
      setShowTemplates(false)
    } else if (workoutData && workoutData.error) {
      setError(workoutData.error)
    }
  }, [shareWorkout])

  // Effect: Hide templates when user starts custom workflow
  useEffect((): void => {
    if (active > 0) {
      setShowTemplates(false)
    }
  }, [active])

  return (
    <Layout isFetching={isLoading} error={error} setError={setError}>
      {/* Show templates only on initial load (step 0) */}
      {showTemplates && active === 0 && (
        <>
          <WorkoutTemplates
            onTemplateSelect={handleTemplateSelect}
            userEquipment={equipment}
          />
          <Divider
            my='xl'
            label={
              <Text size='sm' color='dimmed'>
                or create a custom workout
              </Text>
            }
            labelPosition='center'
            className='my-6'
          />
        </>
      )}

      <Stepper active={active} onStepClick={jumpToStep} breakpoint='sm'>
        <Stepper.Step label='Equipment' description='Select your equipment'>
          <Equipment equipment={equipment} updateEquipment={updateEquipment} />
        </Stepper.Step>
        <Stepper.Step label='Muscles' description='Choose your training'>
          <Muscles
            muscles={muscles}
            setMuscles={setMuscles}
            workout={workout}
            setWorkout={setWorkout}
            equipment={equipment}
            setDifficulties={setDifficulties}
            difficulties={difficulties}
          />
        </Stepper.Step>
        <Stepper.Step label='Exercises' description='Customize your workout'>
          <Exercises
            equipment={equipment}
            muscles={muscles}
            workout={
              workout as unknown as Parameters<typeof Exercises>[0]['workout']
            }
            setWorkout={
              setWorkout as unknown as Parameters<
                typeof Exercises
              >[0]['setWorkout']
            }
            difficulties={difficulties}
          />
        </Stepper.Step>
        <Stepper.Completed>
          <Workout
            workout={
              workout as unknown as Parameters<typeof Workout>[0]['workout']
            }
            updateProgress={
              updateProgress as unknown as Parameters<
                typeof Workout
              >[0]['updateProgress']
            }
            user={user as unknown as Parameters<typeof Workout>[0]['user']}
          />
        </Stepper.Completed>
      </Stepper>

      <Group position='center' mt='xl'>
        {active !== 0 && active < 3 && (
          <Button variant='default' onClick={prevStep}>
            Back
          </Button>
        )}
        {active < 3 && (
          <Button onClick={nextStep} disabled={active === 1 && !muscles.length}>
            {active === 2 ? 'Create Workout' : 'Next step'}
          </Button>
        )}
      </Group>
    </Layout>
  )
}
