import { z } from 'zod'
import type {
  ProfileFormData,
  ProfileFieldName,
  ProfileValidationResult,
} from '@/types/signUp.types'

// ============================================================================
// Constants
// ============================================================================

/** Minimum length for username/slug */
export const SLUG_MIN_LENGTH = 3

/** Maximum length for username/slug */
export const SLUG_MAX_LENGTH = 64

// ============================================================================
// Slugify Configuration
// ============================================================================

/** Options for slugify library */
export const slugifyOptions = {
  replacement: '-',
  lower: true,
  strict: true,
  trim: true,
  locale: 'en',
} as const

// ============================================================================
// Zod Schemas
// ============================================================================

/** Username/slug validation schema with thorough checks */
const slugSchema = z
  .string()
  .trim()
  .min(SLUG_MIN_LENGTH, {
    message: `Username must be at least ${SLUG_MIN_LENGTH} characters`,
  })
  .max(SLUG_MAX_LENGTH, {
    message: `Username must be at most ${SLUG_MAX_LENGTH} characters`,
  })
  .regex(/^[a-zA-Z0-9_-]+$/, {
    message:
      'Username can only contain letters, numbers, underscores, and hyphens',
  })

/** Complete profile form schema */
export const profileSchema = z.object({
  slug: slugSchema,
})

/** Type inferred from the profile schema */
export type ProfileSchemaType = z.infer<typeof profileSchema>

// ============================================================================
// Field Schemas Map
// ============================================================================

/** Map of field names to their individual validation schemas */
type ProfileFieldSchemaMap = {
  slug: typeof slugSchema
}

const profileFieldSchemas: ProfileFieldSchemaMap = {
  slug: slugSchema,
}

// ============================================================================
// Validation Functions
// ============================================================================

/**
 * Validate a single profile field and return error message or null
 * @param fieldName - The name of the field to validate
 * @param value - The current value of the field
 * @returns Error message string or null if valid
 */
export function validateProfileField(
  fieldName: ProfileFieldName,
  value: string
): string | null {
  const schema = profileFieldSchemas[fieldName]
  if (!schema) return null

  const result = schema.safeParse(value)
  if (!result.success) {
    return result.error.issues[0]?.message || 'Invalid value'
  }
  return null
}

/**
 * Validate the entire profile form and return all errors
 * @param values - Complete form data to validate
 * @returns Object with success boolean and errors object
 */
export function validateProfileForm(
  values: ProfileFormData
): ProfileValidationResult {
  const result = profileSchema.safeParse(values)

  if (result.success) {
    return { success: true, errors: {} }
  }

  // Convert Zod errors to a field-keyed object
  const errors: Record<string, string> = {}
  result.error.issues.forEach((issue) => {
    const field = issue.path[0] as string | undefined
    if (field && !errors[field]) {
      errors[field] = issue.message
    }
  })

  return { success: false, errors }
}
