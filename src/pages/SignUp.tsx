import { useState, useEffect, type FormEvent, type ReactElement } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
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
  Progress,
  Flex,
} from '@/components/ui'
import {
  IconAt,
  IconLock,
  IconUser,
  IconBrandGoogle,
  IconBrandTwitter,
  IconCheck,
  IconX,
} from '@tabler/icons-react'
import Layout from '@/components/layout/Layout/Layout.tsx'
import { useAuth } from '@/contexts/AuthContext'
import {
  passwordRequirements,
  getPasswordStrength,
  validateField,
  validateSignUpForm,
} from '@/features/auth/validation/signUpValidation'
import type {
  PasswordRequirementProps,
  SignUpFieldName,
  FieldErrors,
  TouchedFields,
  SignUpFormData,
  ParsedApiResponse,
  SignUpErrorResponse,
} from '@/types/signUp.types'

// ============================================================================
// Sub-Components
// ============================================================================

/**
 * Displays a single password requirement with a check or X icon
 * based on whether the requirement is met
 */
function PasswordRequirement({
  meets,
  label,
}: PasswordRequirementProps): ReactElement {
  return (
    <Text
      color={meets ? 'teal' : 'red'}
      sx={{ display: 'flex', alignItems: 'center' }}
      size='sm'
    >
      {meets ? <IconCheck size='0.9rem' /> : <IconX size='0.9rem' />}
      <Box ml={7}>{label}</Box>
    </Text>
  )
}

// ============================================================================
// Main Component
// ============================================================================

/**
 * SignUp page component
 * Handles user registration with email/password or social authentication
 */
export default function SignUp(): ReactElement {
  // URL search params for error handling
  const [searchParams] = useSearchParams()

  // Auth context - signIn is typed to accept optional provider and credentials
  const { signIn } = useAuth() as {
    signIn: (
      provider?: string,
      credentials?: { username: string; password: string }
    ) => Promise<void>
  }

  // Loading and error states
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [touched, setTouched] = useState<TouchedFields>({})

  // Form field values
  const [username, setUsername] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [confirmPassword, setConfirmPassword] = useState<string>('')

  // Password strength calculation
  const strength: number = getPasswordStrength(password)
  const color = strength === 100 ? 'green' : strength > 50 ? 'yellow' : 'red'

  const checks: ReactElement[] = passwordRequirements.map(
    (requirement, index: number): ReactElement => (
      <PasswordRequirement
        key={index}
        label={requirement.label}
        meets={requirement.re.test(password)}
      />
    )
  )

  // Handle social auth error from URL params
  useEffect((): void => {
    const errorParam: string | null = searchParams.get('error')
    if (errorParam === 'exists') {
      setServerError(
        'Error: You already signed-up with a different method using this email address.'
      )
    }
  }, [searchParams])

  /**
   * Validate a single field when it loses focus
   */
  const handleBlur = (fieldName: SignUpFieldName): void => {
    setTouched(
      (prev: TouchedFields): TouchedFields => ({ ...prev, [fieldName]: true })
    )

    const allValues: SignUpFormData = {
      username,
      email,
      password,
      confirmPassword,
    }
    const error: string | null = validateField(
      fieldName,
      allValues[fieldName],
      allValues
    )

    setFieldErrors(
      (prev: FieldErrors): FieldErrors => ({
        ...prev,
        [fieldName]: error ?? undefined,
      })
    )
  }

  /**
   * Handle field changes with real-time validation for touched fields
   */
  const handleFieldChange = (
    fieldName: SignUpFieldName,
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>
  ): void => {
    setter(value)

    // Clear server error when user starts typing
    if (serverError) setServerError(null)

    // Only validate if field was already touched (blur validation)
    if (touched[fieldName]) {
      const allValues: SignUpFormData = {
        username: fieldName === 'username' ? value : username,
        email: fieldName === 'email' ? value : email,
        password: fieldName === 'password' ? value : password,
        confirmPassword:
          fieldName === 'confirmPassword' ? value : confirmPassword,
      }
      const error: string | null = validateField(fieldName, value, allValues)
      setFieldErrors(
        (prev: FieldErrors): FieldErrors => ({
          ...prev,
          [fieldName]: error ?? undefined,
        })
      )
    }

    // Re-validate confirmPassword when password changes
    if (
      fieldName === 'password' &&
      touched.confirmPassword &&
      confirmPassword
    ) {
      const confirmError: string | null = validateField(
        'confirmPassword',
        confirmPassword,
        {
          username,
          email,
          password: value,
          confirmPassword,
        }
      )
      setFieldErrors(
        (prev: FieldErrors): FieldErrors => ({
          ...prev,
          confirmPassword: confirmError ?? undefined,
        })
      )
    }
  }

  /**
   * Handle form submission with full validation
   */
  const submitForm = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault()
    setServerError(null)

    // Validate all fields
    const formData: SignUpFormData = {
      username,
      email,
      password,
      confirmPassword,
    }
    const { success, errors } = validateSignUpForm(formData)

    // Mark all fields as touched
    setTouched({
      username: true,
      email: true,
      password: true,
      confirmPassword: true,
    })

    if (!success) {
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    setIsLoading(true)

    const data: { email: string; password: string; username: string } = {
      email: email.trim(),
      password: password,
      username: username.trim(),
    }

    fetch('/api/sign-up', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      credentials: 'include',
    })
      .then(
        (r: Response): Promise<ParsedApiResponse> =>
          r
            .json()
            .then(
              (data): ParsedApiResponse => ({ status: r.status, body: data })
            )
      )
      .then((res: ParsedApiResponse): void => {
        if (res.status === 201) {
          signIn('credentials', {
            username: email.trim(),
            password: password,
          })
        } else {
          // Handle server-side validation errors
          const errorBody = res.body as SignUpErrorResponse
          if (errorBody.email) {
            setFieldErrors(
              (prev: FieldErrors): FieldErrors => ({
                ...prev,
                email: errorBody.email,
              })
            )
          } else if (errorBody.error) {
            setServerError(errorBody.error)
          } else {
            setServerError('An unexpected error occurred. Please try again.')
          }
        }
      })
      .catch((): void => {
        setServerError(
          'Network error. Please check your connection and try again.'
        )
      })
      .finally((): void => setIsLoading(false))
  }

  /**
   * Handle social authentication
   */
  const handleSocialAuth = (provider: 'google' | 'twitter'): void => {
    signIn(provider)
  }

  return (
    <Layout isFetching={false} error={null} setError={(): void => {}}>
      <Box
        sx={(theme) => ({
          maxWidth: 400,
          margin: '0 auto',
          [`@media (max-width: ${theme.breakpoints.sm})`]: {
            maxWidth: '100%',
            padding: '0 8px',
          },
        })}
      >
        <Text fw='bold' size='xl' mb='xs' ta='center'>
          Create an account
        </Text>
        <Text color='dimmed' size='sm' ta='center' mb='lg'>
          Join Workout.lol and start tracking your fitness journey
        </Text>

        {serverError && (
          <Box
            mb='md'
            p='sm'
            sx={(theme) => ({
              backgroundColor: theme.colors.red[0],
              borderRadius: theme.radius.sm,
              border: `1px solid ${theme.colors.red[3]}`,
            })}
          >
            <Text color='red' size='sm' ta='center'>
              {serverError}
            </Text>
          </Box>
        )}

        <form onSubmit={submitForm}>
          <Stack spacing='sm'>
            <TextInput
              name='username'
              placeholder='johndoe'
              label='Username'
              description='Optional. Letters, numbers, underscores, and hyphens only.'
              icon={<IconUser size='0.8rem' />}
              value={username}
              onChange={(e): void =>
                handleFieldChange(
                  'username',
                  e.currentTarget.value,
                  setUsername
                )
              }
              onBlur={(): void => handleBlur('username')}
              error={touched.username && fieldErrors.username}
            />
            <TextInput
              name='email'
              placeholder='you@example.com'
              label='E-Mail Address'
              withAsterisk
              type='email'
              icon={<IconAt size='0.8rem' />}
              value={email}
              onChange={(e): void =>
                handleFieldChange('email', e.currentTarget.value, setEmail)
              }
              onBlur={(): void => handleBlur('email')}
              error={touched.email && fieldErrors.email}
            />
            <PasswordInput
              name='password'
              placeholder='Create a strong password'
              label='Password'
              withAsterisk
              icon={<IconLock size='0.8rem' />}
              value={password}
              onChange={(e): void =>
                handleFieldChange(
                  'password',
                  e.currentTarget.value,
                  setPassword
                )
              }
              onBlur={(): void => handleBlur('password')}
              error={touched.password && fieldErrors.password}
            />
            {password.length > 0 && (
              <Box mt='xs'>
                <Progress
                  color={color}
                  value={strength}
                  size='sm'
                  className='mb-2.5'
                />
                <Flex direction='column' gap={4}>
                  {checks}
                </Flex>
              </Box>
            )}
            <PasswordInput
              name='confirmPassword'
              placeholder='Confirm your password'
              label='Confirm Password'
              withAsterisk
              icon={<IconLock size='0.8rem' />}
              value={confirmPassword}
              onChange={(e): void =>
                handleFieldChange(
                  'confirmPassword',
                  e.currentTarget.value,
                  setConfirmPassword
                )
              }
              onBlur={(): void => handleBlur('confirmPassword')}
              error={touched.confirmPassword && fieldErrors.confirmPassword}
            />
            <Button
              type='submit'
              loading={isLoading}
              fullWidth
              size='md'
              mt='sm'
            >
              Create account
            </Button>
          </Stack>
        </form>

        <Divider my='lg' label='or continue with' labelPosition='center' />

        <Group grow mb='md'>
          <Button
            variant='outline'
            leftIcon={<IconBrandGoogle size='1rem' />}
            onClick={(): void => handleSocialAuth('google')}
          >
            Google
          </Button>
          <Button
            variant='outline'
            leftIcon={<IconBrandTwitter size='1rem' />}
            onClick={(): void => handleSocialAuth('twitter')}
          >
            Twitter
          </Button>
        </Group>

        <Text color='dimmed' size='sm' ta='center' mt='md'>
          Already have an account?{' '}
          <Anchor
            size='sm'
            component={Link}
            to='/sign-in'
            sx={{ fontWeight: 500 }}
          >
            Sign in
          </Anchor>
        </Text>
      </Box>
    </Layout>
  )
}
