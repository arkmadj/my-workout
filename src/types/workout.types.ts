// ============================================================================
// Exercise Types
// ============================================================================

/** Muscle group identifier string (e.g., 'Chest', 'Biceps', 'Lats') */
export type MuscleId = string

/** Valid muscle groups that map to badge colors */
export type MuscleGroup =
  | 'Abdominals'
  | 'Biceps'
  | 'Calves'
  | 'Chest'
  | 'Forearms'
  | 'Glutes'
  | 'Hamstrings'
  | 'Lats'
  | 'Lower back'
  | 'Obliques'
  | 'Quads'
  | 'Shoulders'
  | 'Traps'
  | 'Triceps'

/** Individual set data within an exercise */
export interface ExerciseSet {
  /** Number of repetitions in this set */
  reps?: number
  /** Weight used in this set */
  weight?: number
  /** Duration for timed exercises (in seconds) */
  duration?: number
}

/** Exercise data within a workout */
export interface WorkoutExercise {
  /** Unique exercise identifier */
  _id: string
  /** Alternative ID field (used in some contexts) */
  id?: string
  /** Exercise display title */
  title: string
  /** Primary muscle group targeted */
  mainMuscle: MuscleGroup | string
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

// ============================================================================
// Workout Types
// ============================================================================

/** Complete workout data structure */
export interface Workout {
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

// ============================================================================
// Component Props Types
// ============================================================================

/** Props for the ShareIcon internal component */
export interface ShareIconProps {
  /** Workout data containing the ID for share link */
  workout?: Partial<Pick<Workout, 'id'>>
  /** Whether the component is rendered in mobile view */
  mobile?: boolean
}

/** Props for the main WorkoutTable component */
export interface WorkoutTableProps {
  /** Array of workouts to display in the table */
  workouts: Workout[]
  /**
   * Callback function to delete a workout by ID.
   * Required when viewOnly is false/undefined, optional when viewOnly is true.
   */
  deleteWorkout?: (workoutId: string) => void
  /** When true, hides action buttons (share, repeat, delete) */
  viewOnly?: boolean
}

// ============================================================================
// Session Types (from AuthContext)
// ============================================================================

/** User data from session */
export interface SessionUser {
  /** User's email address */
  email: string
  /** User's display name */
  username?: string
  /** User's URL slug */
  slug?: string
}

/** Session data structure */
export interface SessionData {
  /** User information */
  user: SessionUser
}

/** Return type from useSession hook */
export interface UseSessionReturn {
  /** Session data (null if not logged in, undefined if loading) */
  data: SessionData | null | undefined
  /** Current authentication status */
  status: 'loading' | 'authenticated' | 'unauthenticated'
}

// ============================================================================
// CopyButton Render Props Types
// ============================================================================

/** Render props provided by Mantine's CopyButton component */
export interface CopyButtonRenderProps {
  /** Whether the copy action was successful */
  copied: boolean
  /** Function to trigger the copy action */
  copy: () => void
}

// ============================================================================
// Color Scheme Types
// ============================================================================

/** Valid color scheme values */
export type ColorScheme = 'light' | 'dark'

/** Mantine color names for badges */
export type BadgeColor =
  | 'red'
  | 'pink'
  | 'grape'
  | 'violet'
  | 'indigo'
  | 'blue'
  | 'cyan'
  | 'teal'
  | 'green'
  | 'lime'
  | 'yellow'
  | 'orange'
  | 'gray'

/** Mapping of muscle groups to badge colors */
export type MuscleColorMap = Record<string, BadgeColor>
