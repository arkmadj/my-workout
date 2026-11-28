import type { ReactElement, RefObject, ChangeEvent } from 'react'
import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '@/contexts/ThemeContext'
import {
  Text,
  Timeline,
  Button,
  List,
  Input,
  Tooltip,
  LoadingOverlay,
  Modal,
} from '@/components/ui'
import { IconCheck, IconAlertCircle } from '@tabler/icons-react'
import party from 'party-js'
import InfoCard from '@/components/feedback/InfoCard/InfoCard'
import { randomId } from '@/utils/randomId'

// ============================================================================
// Types
// ============================================================================

/** Exercise data for the workout */
interface Exercise {
  /** Unique exercise identifier */
  _id: string
  /** Exercise display title */
  title: string
  /** Array of video URLs for the exercise */
  videos: string[]
  /** Step-by-step instructions */
  steps: string[]
  /** Whether the exercise is completed */
  completed?: boolean
  /** Sets data from previous workout */
  sets?: string[]
}

/** Individual workout within user's history */
interface UserWorkout {
  /** Unique workout identifier */
  id: string
  /** ISO date string when workout was created */
  created_at: string
  /** Array of exercises in this workout */
  exercises: Exercise[]
}

/** User data structure */
interface User {
  /** User's workout history */
  workouts?: UserWorkout[]
}

/** Progress update parameters */
interface ProgressUpdate {
  /** Index of the exercise being updated */
  index: number
  /** Array of set values */
  sets: string[]
}

/** Props for the main Workout component */
interface WorkoutProps {
  /** Array of exercises in the current workout */
  workout: Exercise[]
  /** Callback to update workout progress */
  updateProgress: (update: ProgressUpdate) => void
  /** Current user data */
  user: User
}

/** Props for RepInput component */
interface RepInputProps {
  /** Index of the set (0, 1, or 2) */
  index: number
  /** Callback when set value changes */
  handleChange: (value: string, index: number) => void
  /** Current set values */
  sets: string[]
  /** Previous set value from last workout */
  prevSet?: string
}

/** Props for ExerciseVideo component */
interface ExerciseVideoProps {
  /** Video URL */
  video: string
  /** Additional CSS classes */
  className?: string
  /** Click handler */
  onClick?: () => void
}

/** Props for ActiveExercise component */
interface ActiveExerciseProps {
  /** Current exercise data */
  exercise: Exercise
  /** Function to change to next/previous exercise */
  changeStep: (update: number) => void
  /** Callback when set value changes */
  handleChange: (value: string, index: number) => void
  /** Current set values */
  sets: string[]
  /** Current user data */
  user: User
  /** Current active exercise index */
  active: number
}

// ============================================================================
// TailwindCSS Classes
// ============================================================================

/** Classes for the timeline bullet in dark mode */
const DARK_BULLET_CLASSES = 'bg-[#1A1B1E] w-5 h-5 rounded-full'

/** Classes for the exercise video container */
const VIDEO_CONTAINER_BASE_CLASSES =
  'my-2 mr-8 mb-4 rounded overflow-hidden cursor-pointer w-full relative aspect-video'

// ============================================================================
// Components
// ============================================================================

/**
 * RepInput - Input field for tracking set repetitions
 */
const RepInput = ({
  index,
  handleChange,
  sets,
  prevSet,
}: RepInputProps): ReactElement => (
  <Input
    placeholder={`${index + 1}. Set`}
    maxLength={6}
    className={`mr-2 ${prevSet ? 'w-22.5' : 'w-17.5'}`}
    onChange={(e: ChangeEvent<HTMLInputElement>) =>
      handleChange(e.target.value, index)
    }
    value={sets[index] || ''}
    disabled={index !== 0 && !sets[index - 1]}
    rightSection={
      prevSet ? (
        <Tooltip
          label={`Last time you did ${prevSet}`}
          position='top'
          withArrow
        >
          <div>
            <IconAlertCircle size='0.8rem' className='block opacity-50' />
          </div>
        </Tooltip>
      ) : null
    }
  />
)

/**
 * ExerciseVideo - Displays exercise demonstration video
 */
const ExerciseVideo = ({
  video,
  className = '',
  onClick,
}: ExerciseVideoProps): ReactElement => {
  const [isReady, setIsReady] = useState<boolean>(false)

  const handleVideoReady = (): void => {
    setIsReady(true)
  }

  return (
    <div
      className={`${VIDEO_CONTAINER_BASE_CLASSES} ${className}`}
      onClick={onClick}
    >
      <LoadingOverlay visible={!isReady} />
      <video
        src={video}
        key={video}
        playsInline
        muted
        autoPlay
        loop
        onLoadedData={handleVideoReady}
        className='w-full h-full object-cover'
      />
    </div>
  )
}

/**
 * ActiveExercise - Displays the currently active exercise with controls
 */
const ActiveExercise = ({
  exercise,
  changeStep,
  handleChange,
  sets,
  user,
  active,
}: ActiveExerciseProps): ReactElement => {
  const workouts: UserWorkout[] =
    user &&
    (user.workouts || [])
      .sort(
        (a: UserWorkout, b: UserWorkout) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(1) // remove first (active) workout

  const allCompletedExercises: Exercise[] = (workouts || [])
    .map((w: UserWorkout) => w.exercises)
    .flat()
    .filter((e: Exercise) => e.completed)

  const prevExercise: Partial<Exercise> =
    allCompletedExercises.find((e: Exercise) => e._id === exercise._id) || {}
  const prevSets: string[] = prevExercise.sets || []
  const [opened, setOpened] = useState<boolean>(false)

  return (
    <>
      <Text className='mr-1 font-medium'>{exercise.title}</Text>

      {active !== 0 && (
        <Button
          onClick={() => changeStep(-1)}
          variant='outline'
          size='xs'
          className='my-2'
        >
          Prev Exercise
        </Button>
      )}

      <div className='flex flex-col xs:flex-row'>
        {exercise.videos.map((video: string) => (
          <ExerciseVideo
            key={randomId()}
            video={video}
            onClick={() => setOpened(true)}
          />
        ))}
      </div>
      <Modal
        opened={opened}
        onClose={() => setOpened(false)}
        centered
        withCloseButton={false}
        size='full'
      >
        <div className='flex flex-col xs:flex-row w-full gap-4'>
          {exercise.videos.map((video: string) => (
            <ExerciseVideo
              key={randomId()}
              video={video}
              className='m-0 w-full'
            />
          ))}
        </div>
      </Modal>
      <List type='ordered' className='mb-4'>
        {exercise.steps.map((step: string) => (
          <List.Item key={step}>{step}</List.Item>
        ))}
      </List>

      <div className='flex flex-col xs:flex-row'>
        <div className='flex mb-2 xs:mb-0'>
          <RepInput
            index={0}
            handleChange={handleChange}
            sets={sets}
            prevSet={prevSets[0]}
          />
          <RepInput
            index={1}
            handleChange={handleChange}
            sets={sets}
            prevSet={prevSets[1]}
          />
          <RepInput
            index={2}
            handleChange={handleChange}
            sets={sets}
            prevSet={prevSets[2]}
          />
        </div>
        <Button onClick={() => changeStep(1)}>Next Exercise</Button>
      </div>
    </>
  )
}

/**
 * Workout - Main component for displaying and interacting with a workout session
 *
 * Displays a timeline of exercises with video demonstrations and set tracking.
 * Shows confetti animation upon workout completion.
 *
 * @param props - Component props
 * @returns React element containing the workout interface
 */
const Workout = ({
  workout,
  updateProgress,
  user,
}: WorkoutProps): ReactElement => {
  const { colorScheme } = useTheme()
  const confettiDom: RefObject<HTMLHeadingElement | null> =
    useRef<HTMLHeadingElement>(null)
  const [active, setActive] = useState<number>(0)
  const [sets, setSets] = useState<string[]>([])

  /**
   * Handles set value changes
   */
  const handleChange = (value: string, index: number): void => {
    const newSets: string[] = [
      ...sets.slice(0, index),
      value,
      ...sets.slice(index + 1),
    ]
    setSets(newSets)
  }

  /**
   * Changes to the next or previous exercise
   */
  const changeStep = (update: number): void => {
    const userWorkout: UserWorkout | undefined = (user.workouts || []).sort(
      (a: UserWorkout, b: UserWorkout) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )[0]
    const newIndex: number = active + update

    updateProgress({ index: active, sets })
    setSets((userWorkout?.exercises[newIndex] || {}).sets || [])
    setActive(newIndex)

    if (active === workout.length - 1 && update > 0 && confettiDom.current) {
      party.confetti(confettiDom.current, { count: 40 })
    }
  }

  return (
    <div>
      <InfoCard>
        Keep Workout.lol free. Support us by making a{' '}
        <a
          href='https://ko-fi.com/workout_lol'
          target='_blank'
          rel='noopener noreferrer'
        >
          donation.
        </a>
      </InfoCard>
      {active < workout.length && (
        <Timeline bulletSize={24} lineWidth={2} active={active}>
          {workout.map((exercise: Exercise, index: number) =>
            index === active ? (
              <Timeline.Item
                key={exercise._id}
                bullet={
                  colorScheme === 'dark' && (
                    <div className={DARK_BULLET_CLASSES}></div>
                  )
                }
              >
                <ActiveExercise
                  exercise={exercise}
                  handleChange={handleChange}
                  sets={sets}
                  changeStep={changeStep}
                  user={user}
                  active={active}
                />
              </Timeline.Item>
            ) : (
              <Timeline.Item
                key={exercise._id}
                bullet={active > index && <IconCheck />}
              >
                <Text className='mr-1 font-medium'>{exercise.title}</Text>
              </Timeline.Item>
            )
          )}
        </Timeline>
      )}

      <div
        className={`flex-col items-center ${
          active === workout.length ? 'flex' : 'hidden'
        }`}
      >
        <h1 className='mt-6 text-2xl font-bold' ref={confettiDom}>
          Workout completed!
        </h1>
        <img
          className='mb-4'
          src='/trophy.png'
          alt='illustration of a trophy'
          width={300}
          height={300}
        />
        <Text>Congrats, you completed your workout! 🎉</Text>
        <Text>
          Check your <Link to='/profile'>profile</Link> to see your progress and
          to repeat workouts.
        </Text>
      </div>
    </div>
  )
}

export default Workout
