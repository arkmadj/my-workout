import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  type Mock,
} from 'vitest'
import {
  render,
  screen,
  waitFor,
  type RenderResult,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { Form } from '@/features/profile/components/ProfileForm/ProfileForm'
import type { ProfileUser } from '@/types/signUp.types'

// Mock react-hot-toast
const mockToastSuccess = vi.fn()
const mockToastError = vi.fn()
vi.mock('react-hot-toast', () => ({
  default: {
    success: (msg: string) => mockToastSuccess(msg),
    error: (msg: string) => mockToastError(msg),
  },
}))

// Helper to render Form with providers
const renderForm = (
  user: ProfileUser = { slug: 'test-user' }
): RenderResult => {
  return render(
    <MemoryRouter>
      <Form user={user} />
    </MemoryRouter>
  )
}

describe('Profile Form Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    globalThis.fetch = vi.fn() as Mock
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Form Rendering', () => {
    it('renders the form with username field', () => {
      renderForm()

      expect(screen.getByLabelText(/username/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: /view my profile/i })
      ).toBeInTheDocument()
    })

    it('renders with initial slug value from user prop', () => {
      renderForm({ slug: 'my-username' })

      const input = screen.getByLabelText(/username/i)
      expect(input).toHaveValue('my-username')
    })

    it('renders with empty value when user has no slug', () => {
      renderForm({ slug: undefined })

      const input = screen.getByLabelText(/username/i)
      expect(input).toHaveValue('')
    })

    it('renders view profile link with correct path', () => {
      renderForm({ slug: 'john-doe' })

      const overviewLink = screen.getByRole('link', {
        name: /view my profile/i,
      })
      expect(overviewLink).toHaveAttribute('href', '/view-profile')

      const publicLink = screen.getByRole('link', { name: /public profile/i })
      expect(publicLink).toHaveAttribute('href', '/u/john-doe')
    })
  })

  describe('User Input Handling', () => {
    it('allows typing in username field', async () => {
      const user = userEvent.setup()
      renderForm()

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'new-username')

      expect(input).toHaveValue('new-username')
    })

    it('shows slug preview when username is changed', async () => {
      const user = userEvent.setup()
      renderForm({ slug: 'original-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'New Name Here')

      expect(screen.getByText(/your username will be/i)).toBeInTheDocument()
      expect(screen.getByText('new-name-here')).toBeInTheDocument()
    })

    it('does not show slug preview when username matches original', async () => {
      renderForm({ slug: 'test-user' })

      // Username matches original, so no preview
      expect(
        screen.queryByText(/your username will be/i)
      ).not.toBeInTheDocument()
    })
  })

  describe('Save Button State', () => {
    it('disables save button when username has not changed', () => {
      renderForm({ slug: 'test-user' })

      const saveButton = screen.getByRole('button', { name: /save/i })
      expect(saveButton).toBeDisabled()
    })

    it('enables save button when username is changed', async () => {
      const user = userEvent.setup()
      renderForm({ slug: 'test-user' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'new-username')

      const saveButton = screen.getByRole('button', { name: /save/i })
      expect(saveButton).not.toBeDisabled()
    })
  })

  describe('Form Validation', () => {
    it('shows error when submitting with empty username', async () => {
      const user = userEvent.setup()
      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'a')
      await user.clear(input)

      // Type minimum valid username to enable button, then we'll submit with validation error
      await user.type(input, 'ab')
      await user.click(screen.getByRole('button', { name: /save/i }))

      await waitFor(() => {
        expect(
          screen.getByText(/username must be at least 3 characters/i)
        ).toBeInTheDocument()
      })
    })

    it('shows error for invalid username characters', async () => {
      const user = userEvent.setup()
      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'invalid@name!')
      await user.click(screen.getByRole('button', { name: /save/i }))

      await waitFor(() => {
        expect(
          screen.getByText(
            /username can only contain letters, numbers, underscores, and hyphens/i
          )
        ).toBeInTheDocument()
      })
    })

    it('clears error when user starts typing', async () => {
      const user = userEvent.setup()
      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'ab')
      await user.click(screen.getByRole('button', { name: /save/i }))

      await waitFor(() => {
        expect(
          screen.getByText(/username must be at least 3 characters/i)
        ).toBeInTheDocument()
      })

      // Start typing again - error should clear
      await user.type(input, 'cdef')

      await waitFor(() => {
        expect(
          screen.queryByText(/username must be at least 3 characters/i)
        ).not.toBeInTheDocument()
      })
    })

    it('does not submit when form validation fails', async () => {
      const user = userEvent.setup()
      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'ab')
      await user.click(screen.getByRole('button', { name: /save/i }))

      expect(globalThis.fetch).not.toHaveBeenCalled()
    })
  })

  describe('Form Submission', () => {
    it('submits form successfully with valid data', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 200,
        json: () => Promise.resolve({ slug: 'new-username' }),
      }) as Mock

      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'new-username')
      await user.click(screen.getByRole('button', { name: /save/i }))

      await waitFor(() => {
        expect(globalThis.fetch).toHaveBeenCalledWith('/api/user/old-name', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug: 'new-username' }),
          credentials: 'include',
        })
      })
    })

    it('shows success toast after successful submission', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 200,
        json: () => Promise.resolve({ slug: 'new-username' }),
      }) as Mock

      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'new-username')
      await user.click(screen.getByRole('button', { name: /save/i }))

      await waitFor(() => {
        expect(mockToastSuccess).toHaveBeenCalledWith(
          'The username has been updated.'
        )
      })
    })

    it('updates original slug after successful submission', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 200,
        json: () => Promise.resolve({ slug: 'new-username' }),
      }) as Mock

      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'new-username')
      await user.click(screen.getByRole('button', { name: /save/i }))

      await waitFor(() => {
        // Save button should be disabled again after successful update
        const saveButton = screen.getByRole('button', { name: /save/i })
        expect(saveButton).toBeDisabled()
      })
    })

    it('disables form during submission', async () => {
      const user = userEvent.setup()
      let resolvePromise: (value: unknown) => void
      const fetchPromise = new Promise((resolve) => {
        resolvePromise = resolve
      })
      globalThis.fetch = vi.fn().mockReturnValueOnce(fetchPromise) as Mock

      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'new-username')
      await user.click(screen.getByRole('button', { name: /save/i }))

      // Input should be disabled during submission
      expect(input).toBeDisabled()

      // Resolve the promise
      resolvePromise!({
        status: 200,
        json: () => Promise.resolve({ slug: 'new-username' }),
      })

      await waitFor(() => {
        expect(input).not.toBeDisabled()
      })
    })
  })

  describe('Error Handling', () => {
    it('displays error when username is already taken (409)', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 409,
        json: () => Promise.resolve({ error: 'Username already exists' }),
      }) as Mock

      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'taken-name')
      await user.click(screen.getByRole('button', { name: /save/i }))

      await waitFor(() => {
        expect(
          screen.getByText(/the username taken-name is already taken/i)
        ).toBeInTheDocument()
      })
    })

    it('shows error toast when username is already taken', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 409,
        json: () => Promise.resolve({ error: 'Username already exists' }),
      }) as Mock

      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'taken-name')
      await user.click(screen.getByRole('button', { name: /save/i }))

      await waitFor(() => {
        expect(mockToastError).toHaveBeenCalledWith(
          'Oops! The username is already taken.'
        )
      })
    })

    it('displays server error response', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 400,
        json: () => Promise.resolve({ slug: 'Invalid slug format' }),
      }) as Mock

      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'new-name')
      await user.click(screen.getByRole('button', { name: /save/i }))

      await waitFor(() => {
        expect(screen.getByText(/invalid slug format/i)).toBeInTheDocument()
      })
    })

    it('displays network error on fetch failure', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi
        .fn()
        .mockRejectedValueOnce(new Error('Network error')) as Mock

      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'new-name')
      await user.click(screen.getByRole('button', { name: /save/i }))

      await waitFor(() => {
        expect(
          screen.getByText(/network error. please try again/i)
        ).toBeInTheDocument()
      })
    })

    it('displays generic error message when server returns unexpected error', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 500,
        json: () => Promise.resolve({}),
      }) as Mock

      renderForm({ slug: 'old-name' })

      const input = screen.getByLabelText(/username/i)
      await user.clear(input)
      await user.type(input, 'new-name')
      await user.click(screen.getByRole('button', { name: /save/i }))

      await waitFor(() => {
        expect(
          screen.getByText(/an unexpected error occurred/i)
        ).toBeInTheDocument()
      })
    })
  })
})
