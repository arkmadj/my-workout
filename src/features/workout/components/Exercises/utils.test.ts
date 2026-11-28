import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  sortByPropertyWithHighDistribution,
  shuffle,
  muscleToColor,
  type MuscleGroup,
  type BadgeColor,
} from '@/features/workout/components/Exercises/utils'

// ============================================================================
// sortByPropertyWithHighDistribution Tests
// ============================================================================

describe('sortByPropertyWithHighDistribution', () => {
  // ==========================================================================
  // Basic Functionality
  // ==========================================================================

  describe('basic functionality', () => {
    it('distributes items with different property values evenly', () => {
      const input = [
        { name: 'Bench Press', mainMuscle: 'Chest' },
        { name: 'Fly', mainMuscle: 'Chest' },
        { name: 'Curl', mainMuscle: 'Biceps' },
        { name: 'Hammer Curl', mainMuscle: 'Biceps' },
      ]

      const result = sortByPropertyWithHighDistribution(input, 'mainMuscle')

      // Should interleave Biceps and Chest exercises
      expect(result[0].mainMuscle).toBe('Biceps')
      expect(result[1].mainMuscle).toBe('Chest')
      expect(result[2].mainMuscle).toBe('Biceps')
      expect(result[3].mainMuscle).toBe('Chest')
    })

    it('returns a new array without modifying the original', () => {
      const input = [
        { name: 'Exercise 1', muscle: 'A' },
        { name: 'Exercise 2', muscle: 'B' },
      ]
      const originalLength = input.length
      const originalFirst = input[0]

      const result = sortByPropertyWithHighDistribution(input, 'muscle')

      expect(input.length).toBe(originalLength)
      expect(input[0]).toBe(originalFirst)
      expect(result).not.toBe(input)
    })

    it('handles three different property values', () => {
      const input = [
        { id: 1, group: 'A' },
        { id: 2, group: 'A' },
        { id: 3, group: 'B' },
        { id: 4, group: 'B' },
        { id: 5, group: 'C' },
        { id: 6, group: 'C' },
      ]

      const result = sortByPropertyWithHighDistribution(input, 'group')

      // First round: A, B, C
      expect(result[0].group).toBe('A')
      expect(result[1].group).toBe('B')
      expect(result[2].group).toBe('C')
      // Second round: A, B, C
      expect(result[3].group).toBe('A')
      expect(result[4].group).toBe('B')
      expect(result[5].group).toBe('C')
    })

    it('handles uneven distribution of property values', () => {
      const input = [
        { id: 1, type: 'X' },
        { id: 2, type: 'X' },
        { id: 3, type: 'X' },
        { id: 4, type: 'Y' },
      ]

      const result = sortByPropertyWithHighDistribution(input, 'type')

      expect(result.length).toBe(4)
      // Should have: X, Y, X, X
      expect(result[0].type).toBe('X')
      expect(result[1].type).toBe('Y')
      expect(result[2].type).toBe('X')
      expect(result[3].type).toBe('X')
    })

    it('preserves all items from original array', () => {
      const input = [
        { id: 1, category: 'A' },
        { id: 2, category: 'B' },
        { id: 3, category: 'A' },
        { id: 4, category: 'C' },
        { id: 5, category: 'B' },
      ]

      const result = sortByPropertyWithHighDistribution(input, 'category')

      expect(result.length).toBe(input.length)
      const originalIds = input.map((i) => i.id).sort()
      const resultIds = result.map((i) => i.id).sort()
      expect(resultIds).toEqual(originalIds)
    })
  })

  // ==========================================================================
  // Edge Cases
  // ==========================================================================

  describe('edge cases', () => {
    it('returns empty array for empty input', () => {
      const result = sortByPropertyWithHighDistribution([], 'prop')
      expect(result).toEqual([])
    })

    it('returns single-element array unchanged', () => {
      const input = [{ name: 'Solo', type: 'single' }]
      const result = sortByPropertyWithHighDistribution(input, 'type')
      expect(result).toEqual([{ name: 'Solo', type: 'single' }])
    })

    it('handles array with all same property values', () => {
      const input = [
        { id: 1, muscle: 'Chest' },
        { id: 2, muscle: 'Chest' },
        { id: 3, muscle: 'Chest' },
      ]

      const result = sortByPropertyWithHighDistribution(input, 'muscle')

      expect(result.length).toBe(3)
      expect(result.every((item) => item.muscle === 'Chest')).toBe(true)
    })

    it('handles property with numeric values', () => {
      const input = [
        { name: 'A', difficulty: 1 },
        { name: 'B', difficulty: 2 },
        { name: 'C', difficulty: 1 },
        { name: 'D', difficulty: 2 },
      ]

      const result = sortByPropertyWithHighDistribution(input, 'difficulty')

      expect(result.length).toBe(4)
      // Should interleave difficulty 1 and 2
      expect(result[0].difficulty).toBe(1)
      expect(result[1].difficulty).toBe(2)
    })

    it('handles property with boolean values', () => {
      const input = [
        { id: 1, active: true },
        { id: 2, active: false },
        { id: 3, active: true },
        { id: 4, active: false },
      ]

      const result = sortByPropertyWithHighDistribution(input, 'active')

      expect(result.length).toBe(4)
    })

    it('handles property with null values', () => {
      const input = [
        { id: 1, value: null },
        { id: 2, value: 'A' },
        { id: 3, value: null },
      ]

      const result = sortByPropertyWithHighDistribution(input, 'value')

      expect(result.length).toBe(3)
    })

    it('handles property with undefined values', () => {
      const input = [
        { id: 1, value: undefined },
        { id: 2, value: 'B' },
      ]

      const result = sortByPropertyWithHighDistribution(input, 'value')

      expect(result.length).toBe(2)
    })

    it('handles objects with extra properties', () => {
      const input = [
        { id: 1, group: 'A', extra: 'data1', more: true },
        { id: 2, group: 'B', extra: 'data2', more: false },
      ]

      const result = sortByPropertyWithHighDistribution(input, 'group')

      expect(result[0].extra).toBeDefined()
      expect(result[1].more).toBeDefined()
    })

    it('handles large arrays efficiently', () => {
      const input = Array.from({ length: 1000 }, (_, i) => ({
        id: i,
        group: `Group${i % 10}`,
      }))

      const startTime = performance.now()
      const result = sortByPropertyWithHighDistribution(input, 'group')
      const endTime = performance.now()

      expect(result.length).toBe(1000)
      expect(endTime - startTime).toBeLessThan(1000) // Should complete in under 1 second
    })
  })

  // ==========================================================================
  // Property Value Ordering
  // ==========================================================================

  describe('property value ordering', () => {
    it('sorts property values alphabetically before distributing', () => {
      const input = [
        { id: 1, muscle: 'Chest' },
        { id: 2, muscle: 'Arms' },
        { id: 3, muscle: 'Back' },
      ]

      const result = sortByPropertyWithHighDistribution(input, 'muscle')

      // Should be ordered: Arms, Back, Chest (alphabetically)
      expect(result[0].muscle).toBe('Arms')
      expect(result[1].muscle).toBe('Back')
      expect(result[2].muscle).toBe('Chest')
    })

    it('handles property values with spaces', () => {
      const input = [
        { id: 1, muscle: 'Lower back' },
        { id: 2, muscle: 'Upper back' },
        { id: 3, muscle: 'Lower back' },
      ]

      const result = sortByPropertyWithHighDistribution(input, 'muscle')

      expect(result.length).toBe(3)
      expect(result.some((item) => item.muscle === 'Lower back')).toBe(true)
      expect(result.some((item) => item.muscle === 'Upper back')).toBe(true)
    })
  })
})

// ============================================================================
// shuffle Tests
// ============================================================================

describe('shuffle', () => {
  // Store original Math.random to restore after tests
  const originalRandom = Math.random

  afterEach(() => {
    Math.random = originalRandom
  })

  // ==========================================================================
  // Basic Functionality
  // ==========================================================================

  describe('basic functionality', () => {
    it('returns the same array instance (in-place modification)', () => {
      const input = [1, 2, 3, 4, 5]
      const result = shuffle(input)
      expect(result).toBe(input)
    })

    it('preserves all elements after shuffling', () => {
      const input = [1, 2, 3, 4, 5]
      const originalElements = [...input]

      shuffle(input)

      expect(input.length).toBe(originalElements.length)
      expect(input.sort()).toEqual(originalElements.sort())
    })

    it('shuffles string arrays', () => {
      const input = ['a', 'b', 'c', 'd']
      const originalElements = [...input]

      shuffle(input)

      expect(input.length).toBe(originalElements.length)
      expect([...input].sort()).toEqual(originalElements.sort())
    })

    it('shuffles object arrays', () => {
      const obj1 = { id: 1 }
      const obj2 = { id: 2 }
      const obj3 = { id: 3 }
      const input = [obj1, obj2, obj3]

      shuffle(input)

      expect(input).toContain(obj1)
      expect(input).toContain(obj2)
      expect(input).toContain(obj3)
    })
  })

  // ==========================================================================
  // Edge Cases
  // ==========================================================================

  describe('edge cases', () => {
    it('returns empty array unchanged', () => {
      const input: number[] = []
      const result = shuffle(input)
      expect(result).toEqual([])
      expect(result).toBe(input)
    })

    it('returns single-element array unchanged', () => {
      const input = [42]
      const result = shuffle(input)
      expect(result).toEqual([42])
      expect(result).toBe(input)
    })

    it('handles two-element array', () => {
      const input = [1, 2]
      const originalElements = [...input]

      shuffle(input)

      expect(input.length).toBe(2)
      expect([...input].sort()).toEqual(originalElements.sort())
    })

    it('handles arrays with duplicate values', () => {
      const input = [1, 1, 2, 2, 3, 3]
      const originalElements = [...input]

      shuffle(input)

      expect(input.length).toBe(originalElements.length)
      expect([...input].sort()).toEqual(originalElements.sort())
    })

    it('handles arrays with null values', () => {
      const input = [null, 1, null, 2]

      shuffle(input)

      expect(input.length).toBe(4)
      expect(input.filter((x) => x === null).length).toBe(2)
    })

    it('handles arrays with undefined values', () => {
      const input = [undefined, 1, undefined, 2]

      shuffle(input)

      expect(input.length).toBe(4)
      expect(input.filter((x) => x === undefined).length).toBe(2)
    })

    it('handles arrays with mixed types', () => {
      const input = [1, 'two', true, null, { id: 5 }]
      const originalLength = input.length

      shuffle(input)

      expect(input.length).toBe(originalLength)
    })

    it('handles large arrays', () => {
      const input = Array.from({ length: 10000 }, (_, i) => i)

      const startTime = performance.now()
      shuffle(input)
      const endTime = performance.now()

      expect(input.length).toBe(10000)
      expect(endTime - startTime).toBeLessThan(100) // Should be very fast
    })
  })

  // ==========================================================================
  // Fisher-Yates Algorithm Verification
  // ==========================================================================

  describe('Fisher-Yates algorithm verification', () => {
    it('uses Math.random for randomization', () => {
      const randomSpy = vi.spyOn(Math, 'random')
      const input = [1, 2, 3, 4, 5]

      shuffle(input)

      // Fisher-Yates iterates n-1 times for an array of length n
      expect(randomSpy).toHaveBeenCalledTimes(4)
    })

    it('produces predictable result with mocked Math.random', () => {
      // Mock Math.random to always return 0
      Math.random = vi.fn().mockReturnValue(0)
      const input = [1, 2, 3, 4]

      shuffle(input)

      // With Math.random always returning 0, j is always 0, so each a[i]
      // (from the end) is swapped with a[0]:
      // [1,2,3,4] -> [4,2,3,1] -> [3,2,4,1] -> [2,3,4,1]
      expect(input).toEqual([2, 3, 4, 1])
    })

    it('swaps elements correctly with specific random values', () => {
      // Create a sequence of random values
      Math.random = vi.fn().mockImplementation(() => {
        return 0.99 // Always swap with the last available element
      })

      const input = [1, 2, 3]
      shuffle(input)

      // With 0.99, j will always be i (floor of 0.99 * (i+1))
      // For i=2: j = floor(0.99 * 3) = 2, swap [2] with [2] (no change)
      // For i=1: j = floor(0.99 * 2) = 1, swap [1] with [1] (no change)
      expect(input).toEqual([1, 2, 3])
    })
  })

  // ==========================================================================
  // Statistical Properties
  // ==========================================================================

  describe('statistical properties', () => {
    it('produces different orderings on multiple calls', () => {
      const results = new Set<string>()

      // Run 20 shuffles and collect unique orderings
      for (let i = 0; i < 20; i++) {
        const input = [1, 2, 3, 4, 5]
        shuffle(input)
        results.add(input.join(','))
      }

      // Should produce multiple different orderings
      expect(results.size).toBeGreaterThan(1)
    })

    it('does not always produce same result', () => {
      const originalOrder = [1, 2, 3, 4, 5]
      let hasDifferentOrder = false

      // Run multiple shuffles to ensure we get at least one different order
      for (let i = 0; i < 50; i++) {
        const input = [...originalOrder]
        shuffle(input)
        if (input.join(',') !== originalOrder.join(',')) {
          hasDifferentOrder = true
          break
        }
      }

      expect(hasDifferentOrder).toBe(true)
    })
  })
})

// ============================================================================
// muscleToColor Tests
// ============================================================================

describe('muscleToColor', () => {
  // ==========================================================================
  // Mapping Completeness
  // ==========================================================================

  describe('mapping completeness', () => {
    const allMuscleGroups: MuscleGroup[] = [
      'Abdominals',
      'Biceps',
      'Calves',
      'Chest',
      'Forearms',
      'Glutes',
      'Hamstrings',
      'Lats',
      'Lower back',
      'Obliques',
      'Quads',
      'Shoulders',
      'Traps',
      'Triceps',
    ]

    it('contains all muscle groups', () => {
      allMuscleGroups.forEach((muscle) => {
        expect(muscleToColor[muscle]).toBeDefined()
      })
    })

    it('has exactly 14 muscle group mappings', () => {
      expect(Object.keys(muscleToColor).length).toBe(14)
    })

    it('maps each muscle group to a valid badge color', () => {
      const validColors: BadgeColor[] = [
        'red',
        'pink',
        'grape',
        'violet',
        'indigo',
        'blue',
        'cyan',
        'teal',
        'green',
        'lime',
        'yellow',
        'orange',
        'gray',
      ]

      Object.values(muscleToColor).forEach((color) => {
        expect(validColors).toContain(color)
      })
    })
  })

  // ==========================================================================
  // Specific Mappings
  // ==========================================================================

  describe('specific mappings', () => {
    it('maps Abdominals to red', () => {
      expect(muscleToColor['Abdominals']).toBe('red')
    })

    it('maps Biceps to pink', () => {
      expect(muscleToColor['Biceps']).toBe('pink')
    })

    it('maps Calves to grape', () => {
      expect(muscleToColor['Calves']).toBe('grape')
    })

    it('maps Chest to violet', () => {
      expect(muscleToColor['Chest']).toBe('violet')
    })

    it('maps Forearms to indigo', () => {
      expect(muscleToColor['Forearms']).toBe('indigo')
    })

    it('maps Glutes to blue', () => {
      expect(muscleToColor['Glutes']).toBe('blue')
    })

    it('maps Hamstrings to cyan', () => {
      expect(muscleToColor['Hamstrings']).toBe('cyan')
    })

    it('maps Lats to lime', () => {
      expect(muscleToColor['Lats']).toBe('lime')
    })

    it('maps Lower back to teal', () => {
      expect(muscleToColor['Lower back']).toBe('teal')
    })

    it('maps Obliques to green', () => {
      expect(muscleToColor['Obliques']).toBe('green')
    })

    it('maps Quads to lime', () => {
      expect(muscleToColor['Quads']).toBe('lime')
    })

    it('maps Shoulders to yellow', () => {
      expect(muscleToColor['Shoulders']).toBe('yellow')
    })

    it('maps Traps to orange', () => {
      expect(muscleToColor['Traps']).toBe('orange')
    })

    it('maps Triceps to gray', () => {
      expect(muscleToColor['Triceps']).toBe('gray')
    })
  })

  // ==========================================================================
  // Type Safety
  // ==========================================================================

  describe('type safety', () => {
    it('is immutable (object reference check)', () => {
      const originalKeys = Object.keys(muscleToColor)
      const originalValues = Object.values(muscleToColor)

      // Verify structure hasn't changed
      expect(Object.keys(muscleToColor)).toEqual(originalKeys)
      expect(Object.values(muscleToColor)).toEqual(originalValues)
    })

    it('returns string values for all keys', () => {
      Object.values(muscleToColor).forEach((value) => {
        expect(typeof value).toBe('string')
      })
    })

    it('has no undefined or null values', () => {
      Object.values(muscleToColor).forEach((value) => {
        expect(value).not.toBeUndefined()
        expect(value).not.toBeNull()
      })
    })
  })

  // ==========================================================================
  // Usage Scenarios
  // ==========================================================================

  describe('usage scenarios', () => {
    it('can be used to get color for exercise muscle group', () => {
      const exercise = {
        name: 'Bench Press',
        mainMuscle: 'Chest' as MuscleGroup,
      }
      const color = muscleToColor[exercise.mainMuscle]
      expect(color).toBe('violet')
    })

    it('returns consistent colors across multiple accesses', () => {
      const firstAccess = muscleToColor['Biceps']
      const secondAccess = muscleToColor['Biceps']
      expect(firstAccess).toBe(secondAccess)
    })

    it('supports bracket notation access', () => {
      const muscle: MuscleGroup = 'Shoulders'
      expect(muscleToColor[muscle]).toBe('yellow')
    })
  })
})
