import { z } from 'zod'
import type {
  SignInFormData,
  SignInFieldName,
  SignInValidationResult,
} from '@/types/signUp.types'

// ============================================================================
// Zod Schemas
// ============================================================================

/** Email validation schema with thorough checks */
const signInEmailSchema = z
  .string()
  .trim()
  .min(1, { message: 'Email is required' })
  .email({ message: 'Please enter a valid email address' })
  .max(254, { message: 'Email address is too long' })

/** Password validation schema - simpler than sign-up (no strength requirements) */
const signInPasswordSchema = z
  .string()
  .min(1, { message: 'Password is required' })

/** Complete sign-in form schema */
export const signInSchema = z.object({
  email: signInEmailSchema,
  password: signInPasswordSchema,
})

/** Type inferred from the sign-in schema */
export type SignInSchemaType = z.infer<typeof signInSchema>

// ============================================================================
// Field Schemas Map
// ============================================================================

/** Map of field names to their individual validation schemas */
type SignInFieldSchemaMap = {
  email: typeof signInEmailSchema
  password: typeof signInPasswordSchema
}

const signInFieldSchemas: SignInFieldSchemaMap = {
  email: signInEmailSchema,
  password: signInPasswordSchema,
}

// ============================================================================
// Validation Functions
// ============================================================================

/**
 * Validate a single sign-in field and return error message or null
 * @param fieldName - The name of the field to validate
 * @param value - The current value of the field
 * @returns Error message string or null if valid
 */
export function validateSignInField(
  fieldName: SignInFieldName,
  value: string
): string | null {
  const schema = signInFieldSchemas[fieldName]
  if (!schema) return null

  const result = schema.safeParse(value)
  if (!result.success) {
    return result.error.issues[0]?.message || 'Invalid value'
  }
  return null
}

/**
 * Validate the entire sign-in form and return all errors
 * @param values - Complete form data to validate
 * @returns Object with success boolean and errors object
 */
export function validateSignInForm(
  values: SignInFormData
): SignInValidationResult {
  const result = signInSchema.safeParse(values)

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
