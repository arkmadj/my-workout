import { z } from 'zod'
import type {
  PasswordRequirement,
  PasswordRequirementKey,
  SignUpFormData,
  SignUpFieldName,
  ValidationResult,
} from '@/types/signUp.types'

// ============================================================================
// Constants
// ============================================================================

/** Minimum length for password */
export const PASSWORD_MIN_LENGTH: number = 6

/** Minimum length for username */
export const USERNAME_MIN_LENGTH: number = 3

/** Maximum length for username */
export const USERNAME_MAX_LENGTH: number = 30

// ============================================================================
// Password Requirements
// ============================================================================

/**
 * Password strength requirements for UI display
 * Each requirement includes a regex pattern and human-readable label
 */
export const passwordRequirements: readonly PasswordRequirement[] = [
  { re: /.{6,}/, label: 'At least 6 characters', key: 'minLength' },
  { re: /[0-9]/, label: 'Includes number', key: 'number' },
  { re: /[a-z]/, label: 'Includes lowercase letter', key: 'lowercase' },
  { re: /[A-Z]/, label: 'Includes uppercase letter', key: 'uppercase' },
] as const

// ============================================================================
// Password Strength Calculation
// ============================================================================

/**
 * Calculate password strength as a percentage (0-100)
 * @param password - The password to evaluate
 * @returns Strength percentage from 0 to 100
 */
export function getPasswordStrength(password: string): number {
  if (!password) return 0

  let multiplier: number = password.length > 5 ? 0 : 1

  passwordRequirements.forEach((requirement: PasswordRequirement): void => {
    if (!requirement.re.test(password)) {
      multiplier += 1
    }
  })

  return Math.max(
    100 - (100 / (passwordRequirements.length + 1)) * multiplier,
    0
  )
}

// ============================================================================
// Zod Schemas
// ============================================================================

/** Username validation schema - optional field with specific format requirements */
const usernameSchema = z
  .string()
  .trim()
  .min(USERNAME_MIN_LENGTH, {
    message: `Username must be at least ${USERNAME_MIN_LENGTH} characters`,
  })
  .max(USERNAME_MAX_LENGTH, {
    message: `Username must be at most ${USERNAME_MAX_LENGTH} characters`,
  })
  .regex(/^[a-zA-Z0-9_-]+$/, {
    message:
      'Username can only contain letters, numbers, underscores, and hyphens',
  })
  .optional()
  .or(z.literal(''))

/** Email validation schema with thorough checks */
const emailSchema = z
  .string()
  .trim()
  .min(1, { message: 'Email is required' })
  .email({ message: 'Please enter a valid email address' })
  .max(254, { message: 'Email address is too long' })

/** Password validation schema with all requirements */
const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, {
    message: `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
  })
  .max(128, { message: 'Password must be at most 128 characters' })
  .refine((password: string): boolean => /[0-9]/.test(password), {
    message: 'Password must include at least one number',
  })
  .refine((password: string): boolean => /[a-z]/.test(password), {
    message: 'Password must include at least one lowercase letter',
  })
  .refine((password: string): boolean => /[A-Z]/.test(password), {
    message: 'Password must include at least one uppercase letter',
  })

/** Complete sign-up form schema with password confirmation */
export const signUpSchema = z
  .object({
    username: usernameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z
      .string()
      .min(1, { message: 'Please confirm your password' }),
  })
  .refine((data): boolean => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

/** Type inferred from the sign-up schema */
export type SignUpSchemaType = z.infer<typeof signUpSchema>

// ============================================================================
// Field Schemas Map
// ============================================================================

/** Map of field names to their individual validation schemas */
type FieldSchemaMap = {
  username: typeof usernameSchema
  email: typeof emailSchema
  password: typeof passwordSchema
}

const fieldSchemas: FieldSchemaMap = {
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
}

// ============================================================================
// Validation Functions
// ============================================================================

/**
 * Validate a single field and return error message or null
 * @param fieldName - The name of the field to validate
 * @param value - The current value of the field
 * @param allValues - All form values (needed for confirmPassword validation)
 * @returns Error message string or null if valid
 */
export function validateField(
  fieldName: SignUpFieldName,
  value: string,
  allValues: Partial<SignUpFormData> = {}
): string | null {
  if (fieldName === 'confirmPassword') {
    // For confirm password, we need to check against the password
    const result = signUpSchema.safeParse({
      ...allValues,
      [fieldName]: value,
    })

    if (!result.success) {
      const fieldError = result.error.issues.find((e) =>
        e.path.includes(fieldName)
      )
      return fieldError ? fieldError.message : null
    }
    return null
  }

  // For other fields, validate individually
  const schema = fieldSchemas[fieldName as keyof FieldSchemaMap]
  if (!schema) return null

  const result = schema.safeParse(value)
  if (!result.success) {
    return result.error.issues[0]?.message || 'Invalid value'
  }
  return null
}

/**
 * Validate the entire sign-up form and return all errors
 * @param values - Complete form data to validate
 * @returns Object with success boolean and errors object
 */
export function validateSignUpForm(values: SignUpFormData): ValidationResult {
  const result = signUpSchema.safeParse(values)

  if (result.success) {
    return { success: true, errors: {} }
  }

  // Convert Zod errors to a field-keyed object (Zod 4 uses 'issues')
  const errors: Record<string, string> = {}
  result.error.issues.forEach((issue) => {
    const field = issue.path[0] as string | undefined
    if (field && !errors[field]) {
      errors[field] = issue.message
    }
  })

  return { success: false, errors }
}

/**
 * Check if password meets a specific requirement
 * @param password - The password to check
 * @param requirementKey - The key of the requirement to check
 * @returns true if the requirement is met, false otherwise
 */
export function checkPasswordRequirement(
  password: string,
  requirementKey: PasswordRequirementKey
): boolean {
  const requirement = passwordRequirements.find(
    (r: PasswordRequirement): boolean => r.key === requirementKey
  )
  if (!requirement) return false
  return requirement.re.test(password)
}
