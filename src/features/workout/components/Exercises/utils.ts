// ============================================================================
// Type Definitions
// ============================================================================

/** Valid muscle group identifiers */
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

/** Mantine color names for badge styling */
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

/** Mapping of muscle groups to their corresponding badge colors */
export type MuscleColorMap = Record<MuscleGroup, BadgeColor>

/** Generic object with string-indexable properties */
interface PropertyObject {
  [key: string]: unknown
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Sorts an array of objects by a given property while maximizing distribution
 * of different property values throughout the result array.
 *
 * This is useful for creating workout routines where exercises targeting
 * different muscle groups are interleaved rather than grouped together.
 *
 * @typeParam T - Type of objects in the array, must have indexable properties
 * @param arr - Array of objects to sort
 * @param property - Property key to sort and distribute by
 * @returns New array with items distributed by property value
 *
 * @example
 * ```typescript
 * const exercises = [
 *   { name: 'Bench Press', mainMuscle: 'Chest' },
 *   { name: 'Fly', mainMuscle: 'Chest' },
 *   { name: 'Curl', mainMuscle: 'Biceps' },
 * ]
 * const distributed = sortByPropertyWithHighDistribution(exercises, 'mainMuscle')
 * // Result: interleaves Chest and Biceps exercises
 * ```
 */
export const sortByPropertyWithHighDistribution = <T extends PropertyObject>(
  arr: T[],
  property: keyof T & string
): T[] => {
  const sortedArr = [...arr]

  sortedArr.sort((a, b) => {
    if (a[property] < b[property]) {
      return -1
    }
    if (a[property] > b[property]) {
      return 1
    }
    return 0
  })

  const frequencies: Record<string, number> = {}
  sortedArr.forEach((obj) => {
    const value = String(obj[property])
    frequencies[value] = (frequencies[value] || 0) + 1
  })

  const uniqueValues = Object.keys(frequencies)

  const maxFrequency = Math.max(...Object.values(frequencies))
  const rearrangedArray: T[] = []

  for (let i = 0; i < maxFrequency; i++) {
    for (let j = 0; j < uniqueValues.length; j++) {
      const value = uniqueValues[j]
      const subset = sortedArr.filter((obj) => String(obj[property]) === value)

      if (subset.length > i) {
        rearrangedArray.push(subset[i])
      }
    }
  }

  return rearrangedArray
}

/**
 * Shuffles an array in-place using the Fisher-Yates algorithm.
 *
 * @typeParam T - Type of elements in the array
 * @param a - Array to shuffle (modified in-place)
 * @returns The same array, now shuffled
 *
 * @example
 * ```typescript
 * const exercises = ['Push-ups', 'Pull-ups', 'Squats']
 * shuffle(exercises) // Randomly reorders the array
 * ```
 */
export const shuffle = <T>(a: T[]): T[] => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// ============================================================================
// Constants
// ============================================================================

/**
 * Maps muscle group names to Mantine badge color names.
 * Used for consistent color coding of exercises by target muscle.
 */
export const muscleToColor: MuscleColorMap = {
  Abdominals: 'red',
  Biceps: 'pink',
  Calves: 'grape',
  Chest: 'violet',
  Forearms: 'indigo',
  Glutes: 'blue',
  Hamstrings: 'cyan',
  Lats: 'lime',
  'Lower back': 'teal',
  Obliques: 'green',
  Quads: 'lime',
  Shoulders: 'yellow',
  Traps: 'orange',
  Triceps: 'gray',
}
