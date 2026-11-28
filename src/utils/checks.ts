// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Represents a value that can be checked for emptiness.
 * - Objects: checked by number of keys
 * - Strings: checked by equality to empty string
 * - Arrays: checked by length (via object keys)
 */
export type Emptyable = object | string | null | undefined

/**
 * Represents a value that may or may not be defined.
 * Used for checking against undefined and null.
 */
export type Definable<T> = T | null | undefined

// ============================================================================
// Type Guards and Utility Functions
// ============================================================================

/**
 * Checks if a value is empty.
 *
 * Behavior by type:
 * - Objects (including arrays): Returns true if the object has no enumerable keys
 * - Strings: Returns true if the string is empty ('')
 * - null/undefined: Returns true (considered empty)
 * - Other types (number, boolean, function, symbol): Returns false
 *
 * @param subject - The value to check for emptiness
 * @returns True if the value is considered empty, false otherwise
 *
 * @example
 * ```typescript
 * isEmpty({})           // true
 * isEmpty({ a: 1 })     // false
 * isEmpty([])           // true
 * isEmpty([1, 2])       // false
 * isEmpty('')           // true
 * isEmpty('hello')      // false
 * isEmpty(null)         // true
 * isEmpty(undefined)    // true
 * isEmpty(0)            // false
 * isEmpty(false)        // false
 * ```
 */
export function isEmpty(subject: unknown): boolean {
  // Handle null and undefined as empty
  if (subject === null || subject === undefined) {
    return true
  }

  switch (typeof subject) {
    case 'object':
      // Arrays and plain objects - check by enumerable key count
      return Object.keys(subject).length === 0
    case 'string':
      return subject === ''
    default:
      // Numbers, booleans, functions, symbols are not considered empty
      return false
  }
}

/**
 * Checks if a value is defined (not undefined and not null).
 *
 * This is a type guard that narrows the type from `T | null | undefined` to `T`.
 *
 * @param value - The value to check for defined-ness
 * @returns True if the value is neither undefined nor null
 *
 * @example
 * ```typescript
 * isDefined(42)          // true
 * isDefined('hello')     // true
 * isDefined(0)           // true
 * isDefined('')          // true
 * isDefined(false)       // true
 * isDefined(null)        // false
 * isDefined(undefined)   // false
 *
 * // Type narrowing example:
 * const value: string | undefined = getValue()
 * if (isDefined(value)) {
 *   // value is narrowed to type `string` here
 *   console.log(value.toUpperCase())
 * }
 * ```
 */
export function isDefined<T>(value: Definable<T>): value is T {
  return typeof value !== 'undefined' && value !== null
}

/**
 * Checks if a value is neither undefined, null, nor empty.
 *
 * Combines isDefined and isEmpty checks for convenience.
 *
 * @param value - The value to check
 * @returns True if the value is defined and not empty
 *
 * @example
 * ```typescript
 * hasValue('hello')      // true
 * hasValue('')           // false
 * hasValue({ a: 1 })     // true
 * hasValue({})           // false
 * hasValue([1])          // true
 * hasValue([])           // false
 * hasValue(null)         // false
 * hasValue(undefined)    // false
 * ```
 */
export function hasValue<T>(value: Definable<T>): value is T {
  return isDefined(value) && !isEmpty(value)
}
