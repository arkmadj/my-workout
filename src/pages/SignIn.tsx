import {
  useState,
  useEffect,
  type FormEvent,
  type ReactElement,
  type Dispatch,
  type SetStateAction,
} from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import type { NavigateFunction } from 'react-router-dom'
import {
  Text,
  TextInput,
  PasswordInput,
  Button,
  Divider,
  Stack,
  Box,
  Group,
  Anchor,
} from '@/components/ui'
import {
  IconAt,
  IconLock,
  IconBrandGoogle,
  IconBrandTwitter,
} from '@tabler/icons-react'
import Layout from '@/components/layout/Layout/Layout.tsx'
import { useAuth, useSession } from '@/contexts/AuthContext'
import {
  validateSignInField,
  validateSignInForm,
} from '@/features/auth/validation/signInValidation'
import type {
  SignInFieldName,
  SignInFieldErrors,
  SignInTouchedFields,
  SignInFormData,
  AuthContextValue,
  SessionData,
  SignInCredentials,
  SignInResult,
} from '@/types/signUp.types'

// ============================================================================
// Constants
// ============================================================================

/** Error message displayed when account already exists with different auth method */
const ERROR_ACCOUNT_EXISTS: string =
  'Error: You already signed-up with a different method using this email address.'

/** Error message displayed when credentials are invalid */
const ERROR_INVALID_CREDENTIALS: string = 'Invalid email or password.'

/** Error message displayed when network error occurs */
const ERROR_NETWORK: string =
  'Network error. Please check your connection and try again.'

// ============================================================================
// Type Definitions
// ============================================================================

/** Session hook return type */
interface UseSessionReturn {
  data: SessionData | null | undefined
  status: 'loading' | 'authenticated' | 'unauthenticated'
}

// ============================================================================
// Main Component
// ============================================================================

/**
 * SignIn page component
 *
 * Handles user authentication with email/password credentials
 * or social authentication providers (Google, Twitter).
 *
 * Features:
 * - Real-time field validation on blur and change
 * - Server-side error display
 * - OAuth provider buttons
 * - Redirect to profile on successful login
 * - Link to sign-up page for new users
 *
 * @returns {ReactElement} The rendered sign-in form
 */
export default function SignIn(): ReactElement {
  // Router hooks with explicit types
  const [searchParams] = useSearchParams()
  const navigate: NavigateFunction = useNavigate()

  // Auth hooks - cast to proper types since AuthContext is in JSX
  const { signIn } = useAuth() as AuthContextValue
  const { data: session }: UseSessionReturn = useSession() as UseSessionReturn

  // Loading and error state
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [serverError, setServerError] = useState<string | null>(null)

  // Form field values
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')

  // Field-level validation state
  const [fieldErrors, setFieldErrors] = useState<SignInFieldErrors>({})
  const [touched, setTouched] = useState<SignInTouchedFields>({})

  // ============================================================================
  // Effects
  // ============================================================================

  /**
   * Handle error from URL params
   * Displays error message if user tried to sign up with existing account
   */
  useEffect((): void => {
    const errorParam: string | null = searchParams.get('error')
    if (errorParam === 'exists') {
      setServerError(ERROR_ACCOUNT_EXISTS)
    }
  }, [searchParams])

  /**
   * Redirect authenticated users to profile page
   */
  useEffect((): void => {
    if (session) {
      navigate('/profile')
    }
  }, [session, navigate])

  // ============================================================================
  // Event Handlers
  // ============================================================================

  /**
   * Handle field value changes with real-time validation
   *
   * Updates the field value and validates if the field has been touched.
   * Clears server error when user starts typing.
   *
   * @param fieldName - The name of the field being changed
   * @param value - The new value of the field
   * @param setter - State setter function for the field
   */
  const handleFieldChange = (
    fieldName: SignInFieldName,
    value: string,
    setter: Dispatch<SetStateAction<string>>
  ): void => {
    setter(value)
    if (serverError) setServerError(null)

    // Only validate if field has been touched
    if (touched[fieldName]) {
      const error: string | null = validateSignInField(fieldName, value)
      setFieldErrors(
        (prev: SignInFieldErrors): SignInFieldErrors => ({
          ...prev,
          [fieldName]: error || undefined,
        })
      )
    }
  }

  /**
   * Handle field blur event - mark as touched and validate
   *
   * Marks the field as touched and performs validation.
   * This enables showing validation errors after user leaves the field.
   *
   * @param fieldName - The name of the field that lost focus
   */
  const handleBlur = (fieldName: SignInFieldName): void => {
    setTouched(
      (prev: SignInTouchedFields): SignInTouchedFields => ({
        ...prev,
        [fieldName]: true,
      })
    )

    const value: string = fieldName === 'email' ? email : password
    const error: string | null = validateSignInField(fieldName, value)
    setFieldErrors(
      (prev: SignInFieldErrors): SignInFieldErrors => ({
        ...prev,
        [fieldName]: error || undefined,
      })
    )
  }

  /**
   * Handle form submission with full validation
   *
   * Validates all form fields and attempts sign-in if valid.
   * Displays server errors if authentication fails.
   *
   * @param e - The form submit event
   */
  const submitForm = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault()
    setServerError(null)

    // Validate all fields
    const formData: SignInFormData = { email, password }
    const { success, errors }: { success: boolean; errors: SignInFieldErrors } =
      validateSignInForm(formData)

    // Mark all fields as touched to show any validation errors
    const allTouched: SignInTouchedFields = {
      email: true,
      password: true,
    }
    setTouched(allTouched)

    if (!success) {
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    setIsLoading(true)

    try {
      // Prepare credentials for sign-in
      const credentials: SignInCredentials = {
        username: email.trim(),
        password: password,
      }

      const result: SignInResult | void = await signIn(
        'credentials',
        credentials
      )

      if (result && !result.ok) {
        setServerError(result.error || ERROR_INVALID_CREDENTIALS)
      }
    } catch {
      setServerError(ERROR_NETWORK)
    } finally {
      setIsLoading(false)
    }
  }

  // ============================================================================
  // Style Functions
  // ============================================================================

  // ============================================================================
  // OAuth Handlers
  // ============================================================================

  /**
   * Handle Google OAuth sign-in
   */
  const handleGoogleSignIn = (): void => {
    void signIn('google')
  }

  /**
   * Handle Twitter OAuth sign-in
   */
  const handleTwitterSignIn = (): void => {
    void signIn('twitter')
  }

  // ============================================================================
  // Render
  // ============================================================================

  return (
    <Layout>
      <Box className='mx-auto max-w-[400px] max-md:max-w-full max-md:px-2'>
        {/* Page Header */}
        <Text fw='bold' size='xl' mb='xs' ta='center'>
          Welcome back
        </Text>
        <Text color='dimmed' size='sm' ta='center' mb='lg'>
          Sign in to your Workout.lol account
        </Text>

        {/* Server Error Alert */}
        {serverError && (
          <Box
            mb='md'
            p='sm'
            className='rounded-[0.25rem] border border-[#ffa8a8] bg-[#fff5f5] dark:border-red-800 dark:bg-red-900/20'
          >
            <Text color='red' size='sm' ta='center'>
              {serverError}
            </Text>
          </Box>
        )}

        {/* Sign-In Form */}
        <form onSubmit={submitForm}>
          <Stack spacing='sm'>
            {/* Email Field */}
            <TextInput
              name='email'
              placeholder='you@example.com'
              label='E-Mail Address'
              withAsterisk
              type='email'
              icon={<IconAt size='0.8rem' />}
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                handleFieldChange('email', e.currentTarget.value, setEmail)
              }
              onBlur={(): void => handleBlur('email')}
              error={touched.email && fieldErrors.email}
            />

            {/* Password Field */}
            <PasswordInput
              name='password'
              placeholder='Your password'
              label='Password'
              withAsterisk
              icon={<IconLock size='0.8rem' />}
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                handleFieldChange(
                  'password',
                  e.currentTarget.value,
                  setPassword
                )
              }
              onBlur={(): void => handleBlur('password')}
              error={touched.password && fieldErrors.password}
            />

            {/* Submit Button */}
            <Button
              type='submit'
              loading={isLoading}
              fullWidth
              size='md'
              mt='sm'
            >
              Sign in
            </Button>
          </Stack>
        </form>

        {/* Social Auth Divider */}
        <Divider my='lg' label='or continue with' labelPosition='center' />

        {/* Social Auth Buttons */}
        <Group grow mb='md'>
          <Button
            variant='outline'
            leftIcon={<IconBrandGoogle size='1rem' />}
            onClick={handleGoogleSignIn}
          >
            Google
          </Button>
          <Button
            variant='outline'
            leftIcon={<IconBrandTwitter size='1rem' />}
            onClick={handleTwitterSignIn}
          >
            Twitter
          </Button>
        </Group>

        {/* Sign Up Link */}
        <Text color='dimmed' size='sm' ta='center' mt='md'>
          Don&apos;t have an account?{' '}
          <Anchor
            size='sm'
            component={Link}
            to='/sign-up'
            sx={{ fontWeight: 500 }}
          >
            Sign up
          </Anchor>
        </Text>
      </Box>
    </Layout>
  )
}
