import type { Dispatch, SetStateAction, FormEvent, ChangeEvent } from 'react'

// ============================================================================
// Form Field Types
// ============================================================================

/** Names of all form fields in the sign-up form */
export type SignUpFieldName =
  | 'username'
  | 'email'
  | 'password'
  | 'confirmPassword'

/** Form data structure for sign-up */
export interface SignUpFormData {
  username: string
  email: string
  password: string
  confirmPassword: string
}

/** Field error state object */
export type FieldErrors = Partial<Record<SignUpFieldName, string>>

/** Touched state object for tracking which fields have been interacted with */
export type TouchedFields = Partial<Record<SignUpFieldName, boolean>>

// ============================================================================
// Password Requirement Types
// ============================================================================

/** Password requirement definition for UI display */
export interface PasswordRequirement {
  /** Regular expression to test the requirement */
  re: RegExp
  /** Human-readable label for the requirement */
  label: string
  /** Unique key identifier for the requirement */
  key: PasswordRequirementKey
}

/** Valid password requirement keys */
export type PasswordRequirementKey =
  | 'minLength'
  | 'number'
  | 'lowercase'
  | 'uppercase'

// ============================================================================
// Validation Types
// ============================================================================

/** Result of validating the sign-up form */
export interface ValidationResult {
  success: boolean
  errors: FieldErrors
}

/** Type for the complete sign-up form data after validation */
export interface ValidatedSignUpData {
  email: string
  password: string
  username: string
}

// ============================================================================
// API Types
// ============================================================================

/** Request body for sign-up API */
export interface SignUpRequest {
  email: string
  password: string
  username: string
}

/** Successful sign-up API response */
export type SignUpSuccessResponse = Record<string, never>

/** Error response from sign-up API */
export interface SignUpErrorResponse {
  email?: string
  error?: string
}

/** Combined API response type */
export type SignUpApiResponse = SignUpSuccessResponse | SignUpErrorResponse

/** Parsed API response with status */
export interface ParsedApiResponse {
  status: number
  body: SignUpApiResponse
}

// ============================================================================
// Component Props Types
// ============================================================================

/** Props for the PasswordRequirement display component */
export interface PasswordRequirementProps {
  /** Whether the requirement is met */
  meets: boolean
  /** Label text to display */
  label: string
}

// ============================================================================
// Hook Return Types
// ============================================================================

/** Return type from useLocalStorage hook */
export interface LocalStorageUser {
  isLoading: boolean
  data: Record<string, unknown> | undefined
}

export type UseLocalStorageReturn = [
  LocalStorageUser,
  Dispatch<SetStateAction<unknown>>,
]

// ============================================================================
// Auth Context Types (re-exported from auth.types.ts for backwards compatibility)
// ============================================================================

export type {
  SignInCredentials,
  AuthProvider,
  SignInResult,
  AuthContextValue,
  SessionUser,
  SessionData,
  SessionState,
  AuthState,
  AuthActions,
  AuthStatus,
  UseSessionReturn,
  UseAuthReturn,
  OAuthProvider,
  CredentialsProvider,
} from '@/types/auth.types'

// ============================================================================
// Event Handler Types
// ============================================================================

/** Form submit event handler type */
export type FormSubmitHandler = (e: FormEvent<HTMLFormElement>) => void

/** Field change handler type */
export type FieldChangeHandler = (
  fieldName: SignUpFieldName,
  value: string,
  setter: Dispatch<SetStateAction<string>>
) => void

/** Field blur handler type */
export type FieldBlurHandler = (fieldName: SignUpFieldName) => void

/** Input change event type */
export type InputChangeEvent = ChangeEvent<HTMLInputElement>

// ============================================================================
// Sign-In Form Types
// ============================================================================

/** Names of all form fields in the sign-in form */
export type SignInFieldName = 'email' | 'password'

/** Form data structure for sign-in */
export interface SignInFormData {
  email: string
  password: string
}

/** Field error state object for sign-in */
export type SignInFieldErrors = Partial<Record<SignInFieldName, string>>

/** Touched state object for tracking which fields have been interacted with in sign-in */
export type SignInTouchedFields = Partial<Record<SignInFieldName, boolean>>

/** Result of validating the sign-in form */
export interface SignInValidationResult {
  success: boolean
  errors: SignInFieldErrors
}

// ============================================================================
// Profile Form Types
// ============================================================================

/** User data for the profile form */
export interface ProfileUser {
  /** User's URL slug for profile */
  slug?: string
  /** User's email address */
  email?: string
  /** User's workouts */
  workouts?: unknown[]
  /** User's equipment */
  equipment?: unknown[]
}

/** Props for the Profile Form component */
export interface ProfileFormProps {
  /** The current user object */
  user: ProfileUser
}

/** Profile form field name */
export type ProfileFieldName = 'slug'

/** Profile form data structure */
export interface ProfileFormData {
  slug: string
}

/** Profile form field errors */
export type ProfileFieldErrors = Partial<Record<ProfileFieldName, string>>

/** Profile form validation result */
export interface ProfileValidationResult {
  success: boolean
  errors: ProfileFieldErrors
}

/** API response for profile update */
export interface ProfileUpdateResponse {
  slug?: string
  error?: string
}

/** Parsed profile API response with status */
export interface ParsedProfileApiResponse {
  status: number
  body: ProfileUpdateResponse
}

/** Account hook return type */
export interface AccountData {
  isLoading: boolean
  data: ProfileUser | null
}

/** Props passed to the wrapped component by withDefinedUser HOC */
export interface WithDefinedUserInjectedProps {
  user: ProfileUser
}

/** Generic props that the HOC wrapper will receive */
export type WithDefinedUserWrapperProps<P> = Omit<
  P,
  keyof WithDefinedUserInjectedProps
>
