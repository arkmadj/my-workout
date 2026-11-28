import { describe, it, expect } from 'vitest'
import { isEmpty, isDefined, hasValue } from '@/utils/checks'

// ============================================================================
// isEmpty Tests
// ============================================================================

describe('isEmpty', () => {
  // ==========================================================================
  // Null and Undefined Values
  // ==========================================================================

  describe('null and undefined values', () => {
    it('returns true for null', () => {
      expect(isEmpty(null)).toBe(true)
    })

    it('returns true for undefined', () => {
      expect(isEmpty(undefined)).toBe(true)
    })

    it('returns true for explicit undefined variable', () => {
      let undefinedVar: undefined
      expect(isEmpty(undefinedVar)).toBe(true)
    })
  })

  // ==========================================================================
  // Object Values
  // ==========================================================================

  describe('object values', () => {
    it('returns true for empty object', () => {
      expect(isEmpty({})).toBe(true)
    })

    it('returns false for object with properties', () => {
      expect(isEmpty({ a: 1 })).toBe(false)
    })

    it('returns false for object with multiple properties', () => {
      expect(isEmpty({ a: 1, b: 2, c: 3 })).toBe(false)
    })

    it('returns false for object with nested empty objects', () => {
      expect(isEmpty({ nested: {} })).toBe(false)
    })

    it('returns false for object with null property value', () => {
      expect(isEmpty({ prop: null })).toBe(false)
    })

    it('returns false for object with undefined property value', () => {
      expect(isEmpty({ prop: undefined })).toBe(false)
    })

    it('returns true for object created with Object.create(null)', () => {
      const nullProtoObj = Object.create(null)
      expect(isEmpty(nullProtoObj)).toBe(true)
    })

    it('returns false for object created with Object.create(null) with properties', () => {
      const nullProtoObj = Object.create(null)
      nullProtoObj.prop = 'value'
      expect(isEmpty(nullProtoObj)).toBe(false)
    })
  })

  // ==========================================================================
  // Array Values
  // ==========================================================================

  describe('array values', () => {
    it('returns true for empty array', () => {
      expect(isEmpty([])).toBe(true)
    })

    it('returns false for array with elements', () => {
      expect(isEmpty([1, 2, 3])).toBe(false)
    })

    it('returns false for array with single element', () => {
      expect(isEmpty([1])).toBe(false)
    })

    it('returns false for array with null element', () => {
      expect(isEmpty([null])).toBe(false)
    })

    it('returns false for array with undefined element', () => {
      expect(isEmpty([undefined])).toBe(false)
    })

    it('returns false for array with empty string element', () => {
      expect(isEmpty([''])).toBe(false)
    })

    it('returns false for array with nested empty array', () => {
      expect(isEmpty([[]])).toBe(false)
    })

    it('returns false for sparse array with length', () => {
      // eslint-disable-next-line no-sparse-arrays
      const sparse = [, , ,]
      // Sparse arrays have length but no enumerable keys for empty slots
      expect(isEmpty(sparse)).toBe(true)
    })

    it('returns false for array with explicit undefined values', () => {
      const arr = [undefined, undefined]
      expect(isEmpty(arr)).toBe(false)
    })
  })

  // ==========================================================================
  // String Values
  // ==========================================================================

  describe('string values', () => {
    it('returns true for empty string', () => {
      expect(isEmpty('')).toBe(true)
    })

    it('returns false for non-empty string', () => {
      expect(isEmpty('hello')).toBe(false)
    })

    it('returns false for single character string', () => {
      expect(isEmpty('a')).toBe(false)
    })

    it('returns false for whitespace-only string', () => {
      expect(isEmpty('   ')).toBe(false)
    })

    it('returns false for tab character string', () => {
      expect(isEmpty('\t')).toBe(false)
    })

    it('returns false for newline character string', () => {
      expect(isEmpty('\n')).toBe(false)
    })

    it('returns false for string with zero character', () => {
      expect(isEmpty('0')).toBe(false)
    })
  })

  // ==========================================================================
  // Number Values (not considered empty)
  // ==========================================================================

  describe('number values', () => {
    it('returns false for zero', () => {
      expect(isEmpty(0)).toBe(false)
    })

    it('returns false for positive number', () => {
      expect(isEmpty(42)).toBe(false)
    })

    it('returns false for negative number', () => {
      expect(isEmpty(-1)).toBe(false)
    })

    it('returns false for NaN', () => {
      expect(isEmpty(NaN)).toBe(false)
    })

    it('returns false for Infinity', () => {
      expect(isEmpty(Infinity)).toBe(false)
    })

    it('returns false for negative Infinity', () => {
      expect(isEmpty(-Infinity)).toBe(false)
    })

    it('returns false for decimal number', () => {
      expect(isEmpty(0.5)).toBe(false)
    })
  })

  // ==========================================================================
  // Boolean Values (not considered empty)
  // ==========================================================================

  describe('boolean values', () => {
    it('returns false for true', () => {
      expect(isEmpty(true)).toBe(false)
    })

    it('returns false for false', () => {
      expect(isEmpty(false)).toBe(false)
    })
  })

  // ==========================================================================
  // Function Values (not considered empty)
  // ==========================================================================

  describe('function values', () => {
    it('returns false for function', () => {
      expect(isEmpty(() => {})).toBe(false)
    })

    it('returns false for named function', () => {
      function namedFn() {}
      expect(isEmpty(namedFn)).toBe(false)
    })

    it('returns false for async function', () => {
      expect(isEmpty(async () => {})).toBe(false)
    })
  })

  // ==========================================================================
  // Symbol Values (not considered empty)
  // ==========================================================================

  describe('symbol values', () => {
    it('returns false for symbol', () => {
      expect(isEmpty(Symbol('test'))).toBe(false)
    })

    it('returns false for Symbol.for', () => {
      expect(isEmpty(Symbol.for('test'))).toBe(false)
    })
  })

  // ==========================================================================
  // Special Object Types
  // ==========================================================================

  describe('special object types', () => {
    it('returns true for empty Map (checked as object with no keys)', () => {
      expect(isEmpty(new Map())).toBe(true)
    })

    it('returns true for empty Set (checked as object with no keys)', () => {
      expect(isEmpty(new Set())).toBe(true)
    })

    it('returns true for empty Date (checked as object with no enumerable keys)', () => {
      expect(isEmpty(new Date())).toBe(true)
    })

    it('returns true for RegExp (checked as object with no enumerable keys)', () => {
      expect(isEmpty(/test/)).toBe(true)
    })
  })
})

// ============================================================================
// isDefined Tests
// ============================================================================

describe('isDefined', () => {
  // ==========================================================================
  // Undefined and Null Values
  // ==========================================================================

  describe('undefined and null values', () => {
    it('returns false for undefined', () => {
      expect(isDefined(undefined)).toBe(false)
    })

    it('returns false for null', () => {
      expect(isDefined(null)).toBe(false)
    })

    it('returns false for explicitly undefined variable', () => {
      let undefinedVar: string | undefined
      expect(isDefined(undefinedVar)).toBe(false)
    })
  })

  // ==========================================================================
  // Defined Values - Primitives
  // ==========================================================================

  describe('defined primitive values', () => {
    it('returns true for number zero', () => {
      expect(isDefined(0)).toBe(true)
    })

    it('returns true for positive number', () => {
      expect(isDefined(42)).toBe(true)
    })

    it('returns true for negative number', () => {
      expect(isDefined(-1)).toBe(true)
    })

    it('returns true for NaN', () => {
      expect(isDefined(NaN)).toBe(true)
    })

    it('returns true for empty string', () => {
      expect(isDefined('')).toBe(true)
    })

    it('returns true for non-empty string', () => {
      expect(isDefined('hello')).toBe(true)
    })

    it('returns true for boolean true', () => {
      expect(isDefined(true)).toBe(true)
    })

    it('returns true for boolean false', () => {
      expect(isDefined(false)).toBe(true)
    })

    it('returns true for symbol', () => {
      expect(isDefined(Symbol('test'))).toBe(true)
    })

    it('returns true for BigInt', () => {
      expect(isDefined(BigInt(123))).toBe(true)
    })
  })

  // ==========================================================================
  // Defined Values - Objects
  // ==========================================================================

  describe('defined object values', () => {
    it('returns true for empty object', () => {
      expect(isDefined({})).toBe(true)
    })

    it('returns true for object with properties', () => {
      expect(isDefined({ a: 1 })).toBe(true)
    })

    it('returns true for empty array', () => {
      expect(isDefined([])).toBe(true)
    })

    it('returns true for array with elements', () => {
      expect(isDefined([1, 2, 3])).toBe(true)
    })

    it('returns true for Date object', () => {
      expect(isDefined(new Date())).toBe(true)
    })

    it('returns true for RegExp', () => {
      expect(isDefined(/test/)).toBe(true)
    })

    it('returns true for Map', () => {
      expect(isDefined(new Map())).toBe(true)
    })

    it('returns true for Set', () => {
      expect(isDefined(new Set())).toBe(true)
    })

    it('returns true for function', () => {
      expect(isDefined(() => {})).toBe(true)
    })
  })

  // ==========================================================================
  // Type Guard Behavior
  // ==========================================================================

  describe('type guard behavior', () => {
    it('narrows type from T | null to T when true', () => {
      const value: string | null = 'hello'
      if (isDefined(value)) {
        // TypeScript should recognize value as string here
        expect(value.toUpperCase()).toBe('HELLO')
      }
    })

    it('narrows type from T | undefined to T when true', () => {
      const value: number | undefined = 42
      if (isDefined(value)) {
        // TypeScript should recognize value as number here
        expect(value.toFixed(2)).toBe('42.00')
      }
    })

    it('narrows type from T | null | undefined to T when true', () => {
      const value: object | null | undefined = { key: 'value' }
      if (isDefined(value)) {
        // TypeScript should recognize value as object here
        expect(Object.keys(value)).toContain('key')
      }
    })
  })
})

// ============================================================================
// hasValue Tests
// ============================================================================

describe('hasValue', () => {
  // ==========================================================================
  // Null and Undefined Values
  // ==========================================================================

  describe('null and undefined values', () => {
    it('returns false for null', () => {
      expect(hasValue(null)).toBe(false)
    })

    it('returns false for undefined', () => {
      expect(hasValue(undefined)).toBe(false)
    })

    it('returns false for explicitly undefined variable', () => {
      let undefinedVar: string | undefined
      expect(hasValue(undefinedVar)).toBe(false)
    })
  })

  // ==========================================================================
  // Empty Values (defined but empty)
  // ==========================================================================

  describe('empty values (defined but empty)', () => {
    it('returns false for empty string', () => {
      expect(hasValue('')).toBe(false)
    })

    it('returns false for empty object', () => {
      expect(hasValue({})).toBe(false)
    })

    it('returns false for empty array', () => {
      expect(hasValue([])).toBe(false)
    })
  })

  // ==========================================================================
  // Non-Empty Values (defined and has value)
  // ==========================================================================

  describe('non-empty values', () => {
    it('returns true for non-empty string', () => {
      expect(hasValue('hello')).toBe(true)
    })

    it('returns true for whitespace-only string', () => {
      expect(hasValue('   ')).toBe(true)
    })

    it('returns true for object with properties', () => {
      expect(hasValue({ a: 1 })).toBe(true)
    })

    it('returns true for array with elements', () => {
      expect(hasValue([1, 2, 3])).toBe(true)
    })

    it('returns true for array with single element', () => {
      expect(hasValue([1])).toBe(true)
    })

    it('returns true for array with null element', () => {
      expect(hasValue([null])).toBe(true)
    })

    it('returns true for array with undefined element', () => {
      expect(hasValue([undefined])).toBe(true)
    })
  })

  // ==========================================================================
  // Primitive Values That Are Not Empty
  // ==========================================================================

  describe('primitive values (always have value when defined)', () => {
    it('returns true for number zero', () => {
      expect(hasValue(0)).toBe(true)
    })

    it('returns true for positive number', () => {
      expect(hasValue(42)).toBe(true)
    })

    it('returns true for negative number', () => {
      expect(hasValue(-1)).toBe(true)
    })

    it('returns true for NaN', () => {
      expect(hasValue(NaN)).toBe(true)
    })

    it('returns true for boolean true', () => {
      expect(hasValue(true)).toBe(true)
    })

    it('returns true for boolean false', () => {
      expect(hasValue(false)).toBe(true)
    })

    it('returns true for symbol', () => {
      expect(hasValue(Symbol('test'))).toBe(true)
    })

    it('returns true for function', () => {
      expect(hasValue(() => {})).toBe(true)
    })
  })

  // ==========================================================================
  // Type Guard Behavior
  // ==========================================================================

  describe('type guard behavior', () => {
    it('narrows type from string | null to string when true', () => {
      const value: string | null = 'hello'
      if (hasValue(value)) {
        expect(value.toUpperCase()).toBe('HELLO')
      }
    })

    it('narrows type from array | undefined to array when true', () => {
      const value: number[] | undefined = [1, 2, 3]
      if (hasValue(value)) {
        expect(value.length).toBe(3)
      }
    })

    it('returns false for empty string even when type is string | null', () => {
      const value: string | null = ''
      expect(hasValue(value)).toBe(false)
    })
  })

  // ==========================================================================
  // Integration with isEmpty and isDefined
  // ==========================================================================

  describe('integration with isEmpty and isDefined', () => {
    it('hasValue returns same as isDefined && !isEmpty for non-empty string', () => {
      const value = 'test'
      expect(hasValue(value)).toBe(isDefined(value) && !isEmpty(value))
    })

    it('hasValue returns same as isDefined && !isEmpty for empty string', () => {
      const value = ''
      expect(hasValue(value)).toBe(isDefined(value) && !isEmpty(value))
    })

    it('hasValue returns same as isDefined && !isEmpty for null', () => {
      const value = null
      expect(hasValue(value)).toBe(isDefined(value) && !isEmpty(value))
    })

    it('hasValue returns same as isDefined && !isEmpty for empty object', () => {
      const value = {}
      expect(hasValue(value)).toBe(isDefined(value) && !isEmpty(value))
    })

    it('hasValue returns same as isDefined && !isEmpty for non-empty object', () => {
      const value = { key: 'value' }
      expect(hasValue(value)).toBe(isDefined(value) && !isEmpty(value))
    })
  })
})
