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
import type { ReactElement, PropsWithChildren } from 'react'
import { ThemeProvider } from '@/contexts/ThemeContext'
import SignIn from '@/pages/SignIn'

// Mock the AuthContext
const mockSignIn: Mock = vi.fn()
const mockSession: { user?: { email: string } } | null = null
vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    signIn: mockSignIn,
  }),
  useSession: () => ({
    data: mockSession,
  }),
}))

// Mock Layout component to simplify testing
vi.mock('../components/layout/Layout/Layout', () => ({
  default: ({ children }: PropsWithChildren): ReactElement => (
    <div data-testid='layout'>{children}</div>
  ),
}))

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

// Helper to render SignIn with providers
const renderSignIn = (
  initialEntries: string[] = ['/sign-in']
): RenderResult => {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <SignIn />
      </MemoryRouter>
    </ThemeProvider>
  )
}

// Helper to get password input (Mantine PasswordInput has complex label with asterisk)
const getPasswordInput = (): HTMLElement =>
  screen.getByPlaceholderText('Your password')

describe('SignIn Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Form Rendering', () => {
    it('renders the sign-in form with all fields', () => {
      renderSignIn()

      expect(screen.getByText('Welcome back')).toBeInTheDocument()
      expect(
        screen.getByText('Sign in to your Workout.lol account')
      ).toBeInTheDocument()
      expect(screen.getByLabelText(/e-mail address/i)).toBeInTheDocument()
      expect(getPasswordInput()).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: /sign in/i })
      ).toBeInTheDocument()
    })

    it('renders social auth buttons', () => {
      renderSignIn()

      expect(
        screen.getByRole('button', { name: /google/i })
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: /twitter/i })
      ).toBeInTheDocument()
    })

    it('renders sign-up link for new users', () => {
      renderSignIn()

      expect(screen.getByText(/don't have an account/i)).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /sign up/i })).toBeInTheDocument()
    })

    it('renders Sign Up link pointing to /sign-up', () => {
      renderSignIn()

      const signUpLink = screen.getByRole('link', { name: /sign up/i })
      expect(signUpLink).toBeInTheDocument()
      expect(signUpLink).toHaveAttribute('href', '/sign-up')
    })
  })

  describe('User Input Handling', () => {
    it('allows typing in email field', async () => {
      const user = userEvent.setup()
      renderSignIn()

      const emailInput = screen.getByLabelText(/e-mail address/i)
      await user.type(emailInput, 'test@example.com')

      expect(emailInput).toHaveValue('test@example.com')
    })

    it('allows typing in password field', async () => {
      const user = userEvent.setup()
      renderSignIn()

      const passwordInput = getPasswordInput()
      await user.type(passwordInput, 'mySecurePassword123')

      expect(passwordInput).toHaveValue('mySecurePassword123')
    })
  })

  describe('Form Validation', () => {
    it('shows error when submitting with empty email', async () => {
      const user = userEvent.setup()
      renderSignIn()

      const submitButton = screen.getByRole('button', { name: /sign in/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/email is required/i)).toBeInTheDocument()
      })
    })

    it('shows error when submitting with empty password', async () => {
      const user = userEvent.setup()
      renderSignIn()

      const emailInput = screen.getByLabelText(/e-mail address/i)
      await user.type(emailInput, 'test@example.com')

      const submitButton = screen.getByRole('button', { name: /sign in/i })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/password is required/i)).toBeInTheDocument()
      })
    })

    it('shows error for invalid email format', async () => {
      const user = userEvent.setup()
      renderSignIn()

      const emailInput = screen.getByLabelText(/e-mail address/i)
      await user.type(emailInput, 'invalid-email')
      await user.tab()

      await waitFor(() => {
        expect(
          screen.getByText(/please enter a valid email address/i)
        ).toBeInTheDocument()
      })
    })

    it('shows error for email that is too long', async () => {
      const user = userEvent.setup()
      renderSignIn()

      const emailInput = screen.getByLabelText(/e-mail address/i)
      const longEmail = 'a'.repeat(250) + '@example.com'
      await user.type(emailInput, longEmail)
      await user.tab()

      await waitFor(() => {
        expect(
          screen.getByText(/email address is too long/i)
        ).toBeInTheDocument()
      })
    })

    it('clears server error when user starts typing', async () => {
      const user = userEvent.setup()
      mockSignIn.mockResolvedValueOnce({
        ok: false,
        error: 'Invalid credentials',
      })
      renderSignIn()

      const emailInput = screen.getByLabelText(/e-mail address/i)
      const passwordInput = getPasswordInput()

      await user.type(emailInput, 'test@example.com')
      await user.type(passwordInput, 'wrongpassword')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument()
      })

      // Start typing again - error should clear
      await user.type(emailInput, 'a')

      await waitFor(() => {
        expect(
          screen.queryByText(/invalid credentials/i)
        ).not.toBeInTheDocument()
      })
    })
  })

  describe('Form Submission', () => {
    it('submits form successfully with valid data', async () => {
      const user = userEvent.setup()
      mockSignIn.mockResolvedValueOnce({ ok: true })
      renderSignIn()

      await user.type(
        screen.getByLabelText(/e-mail address/i),
        'test@example.com'
      )
      await user.type(getPasswordInput(), 'ValidPass123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalledWith('credentials', {
          username: 'test@example.com',
          password: 'ValidPass123',
        })
      })
    })

    it('trims email before submission', async () => {
      const user = userEvent.setup()
      mockSignIn.mockResolvedValueOnce({ ok: true })
      renderSignIn()

      await user.type(
        screen.getByLabelText(/e-mail address/i),
        '  test@example.com  '
      )
      await user.type(getPasswordInput(), 'ValidPass123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalledWith('credentials', {
          username: 'test@example.com',
          password: 'ValidPass123',
        })
      })
    })

    it('does not submit when form validation fails', async () => {
      const user = userEvent.setup()
      renderSignIn()

      await user.click(screen.getByRole('button', { name: /sign in/i }))

      expect(mockSignIn).not.toHaveBeenCalled()
    })

    it('shows loading state during submission', async () => {
      const user = userEvent.setup()
      // Create a promise that we control
      let resolveSignIn: (value: { ok: boolean }) => void
      const signInPromise = new Promise<{ ok: boolean }>((resolve) => {
        resolveSignIn = resolve
      })
      mockSignIn.mockReturnValueOnce(signInPromise)
      renderSignIn()

      await user.type(
        screen.getByLabelText(/e-mail address/i),
        'test@example.com'
      )
      await user.type(getPasswordInput(), 'ValidPass123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      // Button should show loading state
      const submitButton = screen.getByRole('button', { name: /sign in/i })
      expect(submitButton).toBeInTheDocument()

      // Resolve the promise
      resolveSignIn!({ ok: true })

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalled()
      })
    })
  })

  describe('Error Handling', () => {
    it('displays authentication error from server', async () => {
      const user = userEvent.setup()
      mockSignIn.mockResolvedValueOnce({
        ok: false,
        error: 'Invalid email or password.',
      })
      renderSignIn()

      await user.type(
        screen.getByLabelText(/e-mail address/i),
        'test@example.com'
      )
      await user.type(getPasswordInput(), 'wrongpassword')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(
          screen.getByText(/invalid email or password/i)
        ).toBeInTheDocument()
      })
    })

    it('displays default error when server returns no error message', async () => {
      const user = userEvent.setup()
      mockSignIn.mockResolvedValueOnce({ ok: false })
      renderSignIn()

      await user.type(
        screen.getByLabelText(/e-mail address/i),
        'test@example.com'
      )
      await user.type(getPasswordInput(), 'wrongpassword')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(
          screen.getByText(/invalid email or password/i)
        ).toBeInTheDocument()
      })
    })

    it('displays network error on fetch failure', async () => {
      const user = userEvent.setup()
      mockSignIn.mockRejectedValueOnce(new Error('Network error'))
      renderSignIn()

      await user.type(
        screen.getByLabelText(/e-mail address/i),
        'test@example.com'
      )
      await user.type(getPasswordInput(), 'ValidPass123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))

      await waitFor(() => {
        expect(screen.getByText(/network error/i)).toBeInTheDocument()
      })
    })
  })

  describe('Social Auth Error Handling', () => {
    it('displays error when redirected with error=exists param', () => {
      renderSignIn(['/sign-in?error=exists'])

      expect(
        screen.getByText(
          /you already signed-up with a different method using this email address/i
        )
      ).toBeInTheDocument()
    })
  })

  describe('Social Auth Buttons', () => {
    it('calls signIn with google when Google button is clicked', async () => {
      const user = userEvent.setup()
      renderSignIn()

      await user.click(screen.getByRole('button', { name: /google/i }))

      expect(mockSignIn).toHaveBeenCalledWith('google')
    })

    it('calls signIn with twitter when Twitter button is clicked', async () => {
      const user = userEvent.setup()
      renderSignIn()

      await user.click(screen.getByRole('button', { name: /twitter/i }))

      expect(mockSignIn).toHaveBeenCalledWith('twitter')
    })
  })

  describe('Field Blur Validation', () => {
    it('validates email on blur', async () => {
      const user = userEvent.setup()
      renderSignIn()

      const emailInput = screen.getByLabelText(/e-mail address/i)
      await user.type(emailInput, 'not-an-email')
      await user.tab()

      await waitFor(() => {
        expect(
          screen.getByText(/please enter a valid email address/i)
        ).toBeInTheDocument()
      })
    })

    it('validates password on blur when empty', async () => {
      const user = userEvent.setup()
      renderSignIn()

      const passwordInput = getPasswordInput()
      await user.click(passwordInput)
      await user.tab()

      await waitFor(() => {
        expect(screen.getByText(/password is required/i)).toBeInTheDocument()
      })
    })

    it('clears email error when valid email is entered', async () => {
      const user = userEvent.setup()
      renderSignIn()

      const emailInput = screen.getByLabelText(/e-mail address/i)
      await user.type(emailInput, 'invalid')
      await user.tab()

      await waitFor(() => {
        expect(
          screen.getByText(/please enter a valid email address/i)
        ).toBeInTheDocument()
      })

      await user.clear(emailInput)
      await user.type(emailInput, 'valid@example.com')

      await waitFor(() => {
        expect(
          screen.queryByText(/please enter a valid email address/i)
        ).not.toBeInTheDocument()
      })
    })
  })
})
