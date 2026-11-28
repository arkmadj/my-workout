import React, {
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
  type ReactElement,
  type ComponentType,
} from 'react'
import { Link } from 'react-router-dom'
import { TextInput, Button, Group, Tooltip } from '@/components/ui'
import {
  IconUser,
  IconShare,
  IconEye,
  IconExternalLink,
} from '@tabler/icons-react'
import slugify from 'slugify'
import toast from 'react-hot-toast'
import useAccount from '@/hooks/useAccount.ts'
import { copyToClipboard } from '@/utils/clipboard'
import {
  validateProfileForm,
  SLUG_MIN_LENGTH,
  SLUG_MAX_LENGTH,
  slugifyOptions,
} from '@/features/profile/validation/profileValidation'
import type {
  ProfileFormProps,
  ProfileFieldErrors,
  ProfileFormData,
  ParsedProfileApiResponse,
  AccountData,
  WithDefinedUserInjectedProps,
  WithDefinedUserWrapperProps,
} from '@/types/signUp.types'

// ============================================================================
// Form Component
// ============================================================================

/**
 * Profile form component for updating user's username/slug
 * Provides real-time validation and slug preview
 *
 * @param props - Component props containing user data
 * @returns Form element for username editing
 */
const Form = ({ user }: ProfileFormProps): ReactElement => {
  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  const [error, setError] = useState<ProfileFieldErrors | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [slug, setSlug] = useState<string>(user.slug || '')
  const [originalSlug, setOriginalSlug] = useState<string>(user.slug || '')

  /** Computed slugified version of current input */
  const slugified: string = slugify(slug, slugifyOptions)

  // ---------------------------------------------------------------------------
  // Effects
  // ---------------------------------------------------------------------------

  /** Sync local state when user data changes */
  useEffect((): void => {
    setOriginalSlug(user.slug || '')
    setSlug(user.slug || '')
  }, [user.slug])

  // ---------------------------------------------------------------------------
  // Event Handlers
  // ---------------------------------------------------------------------------

  /**
   * Handle input change event
   * Clears errors and updates slug state
   */
  const handleInputChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setError(null)
    setSlug(event.currentTarget.value)
  }

  /**
   * Handle form submission
   * Validates form data and submits to API
   */
  const submitForm = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault()
    setError(null)

    // Validate form data using Zod schema
    const formData: ProfileFormData = { slug }
    const { success, errors } = validateProfileForm(formData)

    if (!success) {
      setError(errors)
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch(`/api/user/${originalSlug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
        credentials: 'include',
      })

      const body = await response.json()
      const res: ParsedProfileApiResponse = { status: response.status, body }

      if (res.status === 200) {
        toast.success('The username has been updated.')
        setIsLoading(false)
        setError(null)
        setOriginalSlug(slug)
        return
      }

      if (res.status === 409) {
        toast.error('Oops! The username is already taken.')
        setError({
          slug: `The username ${slug} is already taken.`,
        })
      } else {
        setError(res.body as ProfileFieldErrors)
      }
    } catch {
      setError({ slug: 'Network error. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  /** Check if save button should be disabled */
  const isSaveDisabled: boolean = isLoading || slug === originalSlug

  /** Check if username preview should be shown */
  const showSlugPreview: boolean = slug !== originalSlug

  /** Check if generic error should be shown */
  const showGenericError: boolean = error !== null && !error.slug

  /**
   * Handle share profile action
   */
  const handleShareProfile = async (): Promise<void> => {
    if (!originalSlug) return
    const url = `${window.location.origin}/u/${originalSlug}`
    await copyToClipboard(url)
    toast.success('Profile link copied to clipboard!')
  }

  return (
    <form onSubmit={submitForm} className='mb-5'>
      <div className='flex items-center mb-2'>
        <TextInput
          name='slug'
          placeholder='i-love-workout'
          label='Username'
          disabled={isLoading}
          withAsterisk
          onChange={handleInputChange}
          value={slug}
          required
          icon={<IconUser size='0.8rem' />}
          minLength={SLUG_MIN_LENGTH}
          maxLength={SLUG_MAX_LENGTH}
          error={error?.slug}
        />
        <Button
          type='submit'
          loading={isLoading}
          disabled={isSaveDisabled}
          className='ml-2 self-end'
        >
          Save
        </Button>
      </div>

      {/* Navigation Links */}
      <Group spacing='sm' mt='sm'>
        <Tooltip label='View your personal profile overview' withArrow>
          <Link to='/view-profile'>
            <Button
              variant='light'
              size='sm'
              leftIcon={<IconEye size='0.9rem' />}
            >
              View My Profile
            </Button>
          </Link>
        </Tooltip>
        {originalSlug && (
          <>
            <Tooltip label='View your public profile page' withArrow>
              <Link to={`/u/${originalSlug}`}>
                <Button
                  variant='outline'
                  size='sm'
                  leftIcon={<IconExternalLink size='0.9rem' />}
                >
                  Public Profile
                </Button>
              </Link>
            </Tooltip>
            <Tooltip label='Copy shareable profile link' withArrow>
              <Button
                variant='subtle'
                size='sm'
                leftIcon={<IconShare size='0.9rem' />}
                onClick={handleShareProfile}
              >
                Share
              </Button>
            </Tooltip>
          </>
        )}
      </Group>

      {showSlugPreview && (
        <div className='flex mt-2'>
          <span className='text-sm text-gray-500 dark:text-gray-400'>
            Your username will be <strong>{slugified}</strong>
          </span>
        </div>
      )}

      {showGenericError && (
        <p className='text-red-500 mb-4'>
          An unexpected error occurred. Please try again or contact support.
        </p>
      )}
    </form>
  )
}

// ============================================================================
// Higher-Order Component
// ============================================================================

/**
 * HOC that provides user data from account hook
 * Handles loading state and ensures user is defined before rendering
 *
 * @typeParam P - Props of the wrapped component (must include user prop)
 * @param Component - Component that requires user data
 * @returns Wrapped component that fetches and provides user data
 */
function withDefinedUser<P extends WithDefinedUserInjectedProps>(
  Component: ComponentType<P>
): ComponentType<WithDefinedUserWrapperProps<P>> {
  const MemoComponent = React.memo(Component)

  const Wrapper = (
    props: WithDefinedUserWrapperProps<P>
  ): ReactElement | null => {
    const [account] = useAccount() as [AccountData, unknown]
    const { data: user = null, isLoading } = account

    if (isLoading || user === null) return null

    // Cast is safe here because we've verified user exists
    const componentProps = { ...props, user } as P
    return <MemoComponent {...componentProps} />
  }

  // Add display name for debugging
  Wrapper.displayName = `withDefinedUser(${Component.displayName || Component.name || 'Component'})`

  return React.memo(Wrapper) as ComponentType<WithDefinedUserWrapperProps<P>>
}

// ============================================================================
// Exports
// ============================================================================

export default withDefinedUser(Form)
export { Form, withDefinedUser }
export type { ProfileFormProps }
