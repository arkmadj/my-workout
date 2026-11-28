/**
 * Workout Templates
 *
 * Predefined workout templates for quick start options.
 * Each template includes a name, description, target muscles, equipment requirements,
 * difficulty level, and an icon for visual representation.
 */

export interface WorkoutTemplate {
  /** Unique identifier for the template */
  id: string
  /** Display name of the workout template */
  name: string
  /** Brief description of the workout */
  description: string
  /** Target muscle groups for this workout */
  muscles: string[]
  /** Required equipment (empty array means bodyweight only) */
  equipment: string[]
  /** Difficulty level */
  difficulty: ('Beginner' | 'Intermediate' | 'Advanced')[]
  /** Icon emoji for visual representation */
  icon: string
  /** Estimated duration in minutes */
  duration?: number
}

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'full-body-beginner',
    name: 'Full Body Beginner',
    description:
      'Perfect for beginners. A balanced full-body workout using just your bodyweight.',
    muscles: ['Chest', 'Lats', 'Quads', 'Shoulders', 'Abdominals'],
    equipment: ['none'],
    difficulty: ['Beginner'],
    icon: '🌟',
    duration: 30,
  },
  {
    id: 'upper-body-strength',
    name: 'Upper Body Strength',
    description:
      'Build upper body strength with dumbbells and bodyweight exercises.',
    muscles: ['Chest', 'Lats', 'Shoulders', 'Biceps', 'Triceps'],
    equipment: ['none', 'dumbbell'],
    difficulty: ['Intermediate'],
    icon: '💪',
    duration: 45,
  },
  {
    id: 'lower-body-power',
    name: 'Lower Body Power',
    description:
      'Strengthen your legs and glutes with targeted lower body exercises.',
    muscles: ['Quads', 'Hamstrings', 'Glutes', 'Calves'],
    equipment: ['none', 'dumbbell'],
    difficulty: ['Intermediate'],
    icon: '🦵',
    duration: 40,
  },
  {
    id: 'core-crusher',
    name: 'Core Crusher',
    description:
      'Intense core workout targeting abs and obliques for a strong midsection.',
    muscles: ['Abdominals', 'Obliques', 'Lower back'],
    equipment: ['none'],
    difficulty: ['Beginner', 'Intermediate'],
    icon: '🔥',
    duration: 20,
  },
  {
    id: 'push-pull-split',
    name: 'Push/Pull Split',
    description:
      'Classic push and pull workout for balanced muscle development.',
    muscles: ['Chest', 'Shoulders', 'Triceps', 'Lats', 'Biceps'],
    equipment: ['none', 'dumbbell', 'pull-up-bar'],
    difficulty: ['Intermediate', 'Advanced'],
    icon: '⚡',
    duration: 50,
  },
  {
    id: 'quick-cardio-strength',
    name: 'Quick Cardio & Strength',
    description:
      'Fast-paced workout combining cardio and strength for maximum efficiency.',
    muscles: ['Chest', 'Quads', 'Shoulders', 'Abdominals'],
    equipment: ['none'],
    difficulty: ['Beginner', 'Intermediate'],
    icon: '⏱️',
    duration: 25,
  },
  {
    id: 'advanced-athlete',
    name: 'Advanced Athlete',
    description:
      'Challenging full-body workout for experienced fitness enthusiasts.',
    muscles: [
      'Chest',
      'Lats',
      'Quads',
      'Shoulders',
      'Abdominals',
      'Hamstrings',
    ],
    equipment: ['none', 'dumbbell', 'barbell', 'pull-up-bar'],
    difficulty: ['Advanced'],
    icon: '🏆',
    duration: 60,
  },
  {
    id: 'arms-focus',
    name: 'Arms Focus',
    description:
      'Dedicated arm workout targeting biceps, triceps, and forearms.',
    muscles: ['Biceps', 'Triceps', 'Forearms'],
    equipment: ['none', 'dumbbell'],
    difficulty: ['Beginner', 'Intermediate'],
    icon: '💪',
    duration: 30,
  },
]
