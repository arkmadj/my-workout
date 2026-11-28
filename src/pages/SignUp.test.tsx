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
import SignUp from '@/pages/SignUp'

// Mock the AuthContext
const mockSignIn: Mock = vi.fn()
vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    signIn: mockSignIn,
  }),
}))

// Mock Layout component to simplify testing
vi.mock('../components/layout/Layout/Layout', () => ({
  default: ({ children }: PropsWithChildren): ReactElement => (
    <div data-testid='layout'>{children}</div>
  ),
}))

// Helper to render SignUp with providers
const renderSignUp = (initialEntries: string[] = ['/signup']): RenderResult => {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <SignUp />
      </MemoryRouter>
    </ThemeProvider>
  )
}

// Helper to get password input (Mantine PasswordInput has complex label with asterisk)
const getPasswordInput = (): HTMLElement =>
  screen.getByPlaceholderText('Create a strong password')
const getConfirmPasswordInput = (): HTMLElement =>
  screen.getByPlaceholderText('Confirm your password')

describe('SignUp Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    globalThis.fetch = vi.fn() as Mock
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('Form Rendering', () => {
    it('renders the sign-up form with all fields', () => {
      renderSignUp()

      expect(screen.getByText('Create an account')).toBeInTheDocument()
      expect(screen.getByLabelText(/username/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/e-mail address/i)).toBeInTheDocument()
      expect(getPasswordInput()).toBeInTheDocument()
      expect(getConfirmPasswordInput()).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: /create account/i })
      ).toBeInTheDocument()
    })

    it('renders social auth buttons', () => {
      renderSignUp()

      expect(
        screen.getByRole('button', { name: /google/i })
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: /twitter/i })
      ).toBeInTheDocument()
    })

    it('renders sign-in link for existing users', () => {
      renderSignUp()

      expect(screen.getByText(/already have an account/i)).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /sign in/i })).toBeInTheDocument()
    })
  })

  describe('User Input Handling', () => {
    it('allows typing in username field', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const usernameInput = screen.getByLabelText(/username/i)
      await user.type(usernameInput, 'johndoe')

      expect(usernameInput).toHaveValue('johndoe')
    })

    it('allows typing in email field', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const emailInput = screen.getByLabelText(/e-mail address/i)
      await user.type(emailInput, 'test@example.com')

      expect(emailInput).toHaveValue('test@example.com')
    })

    it('allows typing in password field', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const passwordInput = getPasswordInput()
      await user.type(passwordInput, 'Test123')

      expect(passwordInput).toHaveValue('Test123')
    })

    it('allows typing in confirm password field', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const confirmInput = getConfirmPasswordInput()
      await user.type(confirmInput, 'Test123')

      expect(confirmInput).toHaveValue('Test123')
    })
  })

  describe('Password Strength Indicator', () => {
    it('shows password requirements when password is entered', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const passwordInput = getPasswordInput()
      await user.type(passwordInput, 'a')

      expect(screen.getByText('At least 6 characters')).toBeInTheDocument()
      expect(screen.getByText('Includes number')).toBeInTheDocument()
      expect(screen.getByText('Includes lowercase letter')).toBeInTheDocument()
      expect(screen.getByText('Includes uppercase letter')).toBeInTheDocument()
    })

    it('does not show password requirements when password is empty', () => {
      renderSignUp()

      expect(
        screen.queryByText('At least 6 characters')
      ).not.toBeInTheDocument()
    })
  })

  describe('Form Validation', () => {
    it('shows error when submitting with empty required fields', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const submitButton = screen.getByRole('button', {
        name: /create account/i,
      })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText(/email is required/i)).toBeInTheDocument()
      })
    })

    it('shows error for invalid email format', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const emailInput = screen.getByLabelText(/e-mail address/i)
      await user.type(emailInput, 'invalid-email')
      await user.tab()

      await waitFor(() => {
        expect(
          screen.getByText(/please enter a valid email address/i)
        ).toBeInTheDocument()
      })
    })

    it('shows error for password too short', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const passwordInput = getPasswordInput()
      await user.type(passwordInput, 'Ab1')
      await user.tab()

      await waitFor(() => {
        expect(
          screen.getByText(/password must be at least 6 characters/i)
        ).toBeInTheDocument()
      })
    })

    it('shows error for password missing number', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const passwordInput = getPasswordInput()
      await user.type(passwordInput, 'Abcdef')
      await user.tab()

      await waitFor(() => {
        expect(
          screen.getByText(/password must include at least one number/i)
        ).toBeInTheDocument()
      })
    })

    it('shows error for password missing lowercase', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const passwordInput = getPasswordInput()
      await user.type(passwordInput, 'ABCDEF1')
      await user.tab()

      await waitFor(() => {
        expect(
          screen.getByText(
            /password must include at least one lowercase letter/i
          )
        ).toBeInTheDocument()
      })
    })

    it('shows error for password missing uppercase', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const passwordInput = getPasswordInput()
      await user.type(passwordInput, 'abcdef1')
      await user.tab()

      await waitFor(() => {
        expect(
          screen.getByText(
            /password must include at least one uppercase letter/i
          )
        ).toBeInTheDocument()
      })
    })

    it('shows error when passwords do not match', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const passwordInput = getPasswordInput()
      const confirmInput = getConfirmPasswordInput()

      await user.type(passwordInput, 'ValidPass1')
      await user.type(confirmInput, 'DifferentPass1')
      await user.tab()

      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
      })
    })

    it('shows error for invalid username characters', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const usernameInput = screen.getByLabelText(/username/i)
      await user.type(usernameInput, 'user@name!')
      await user.tab()

      await waitFor(() => {
        expect(
          screen.getByText(
            /username can only contain letters, numbers, underscores, and hyphens/i
          )
        ).toBeInTheDocument()
      })
    })

    it('shows error for username too short (when provided)', async () => {
      const user = userEvent.setup()
      renderSignUp()

      const usernameInput = screen.getByLabelText(/username/i)
      await user.type(usernameInput, 'ab')
      await user.tab()

      await waitFor(() => {
        expect(
          screen.getByText(/username must be at least 3 characters/i)
        ).toBeInTheDocument()
      })
    })
  })

  describe('Form Submission', () => {
    it('submits form successfully with valid data', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 201,
        json: () => Promise.resolve({}),
      }) as Mock

      renderSignUp()

      await user.type(
        screen.getByLabelText(/e-mail address/i),
        'test@example.com'
      )
      await user.type(getPasswordInput(), 'ValidPass1')
      await user.type(getConfirmPasswordInput(), 'ValidPass1')
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(globalThis.fetch).toHaveBeenCalledWith('/api/sign-up', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'test@example.com',
            password: 'ValidPass1',
            username: '',
          }),
          credentials: 'include',
        })
      })
    })

    it('calls signIn after successful registration', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 201,
        json: () => Promise.resolve({}),
      }) as Mock

      renderSignUp()

      await user.type(
        screen.getByLabelText(/e-mail address/i),
        'test@example.com'
      )
      await user.type(getPasswordInput(), 'ValidPass1')
      await user.type(getConfirmPasswordInput(), 'ValidPass1')
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(mockSignIn).toHaveBeenCalledWith('credentials', {
          username: 'test@example.com',
          password: 'ValidPass1',
        })
      })
    })

    it('includes username in submission when provided', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 201,
        json: () => Promise.resolve({}),
      }) as Mock

      renderSignUp()

      await user.type(screen.getByLabelText(/username/i), 'johndoe')
      await user.type(
        screen.getByLabelText(/e-mail address/i),
        'test@example.com'
      )
      await user.type(getPasswordInput(), 'ValidPass1')
      await user.type(getConfirmPasswordInput(), 'ValidPass1')
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(globalThis.fetch).toHaveBeenCalledWith('/api/sign-up', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'test@example.com',
            password: 'ValidPass1',
            username: 'johndoe',
          }),
          credentials: 'include',
        })
      })
    })

    it('does not submit when form validation fails', async () => {
      const user = userEvent.setup()
      renderSignUp()

      await user.click(screen.getByRole('button', { name: /create account/i }))

      expect(globalThis.fetch).not.toHaveBeenCalled()
    })
  })

  describe('Error Handling', () => {
    it('displays email already exists error from server', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 409,
        json: () => Promise.resolve({ email: 'Email already exists' }),
      }) as Mock

      renderSignUp()

      await user.type(
        screen.getByLabelText(/e-mail address/i),
        'existing@example.com'
      )
      await user.type(getPasswordInput(), 'ValidPass1')
      await user.type(getConfirmPasswordInput(), 'ValidPass1')
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(screen.getByText(/email already exists/i)).toBeInTheDocument()
      })
    })

    it('displays server error message', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 500,
        json: () => Promise.resolve({ error: 'Internal server error' }),
      }) as Mock

      renderSignUp()

      await user.type(
        screen.getByLabelText(/e-mail address/i),
        'test@example.com'
      )
      await user.type(getPasswordInput(), 'ValidPass1')
      await user.type(getConfirmPasswordInput(), 'ValidPass1')
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(screen.getByText(/internal server error/i)).toBeInTheDocument()
      })
    })

    it('displays network error on fetch failure', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi
        .fn()
        .mockRejectedValueOnce(new Error('Network error')) as Mock

      renderSignUp()

      await user.type(
        screen.getByLabelText(/e-mail address/i),
        'test@example.com'
      )
      await user.type(getPasswordInput(), 'ValidPass1')
      await user.type(getConfirmPasswordInput(), 'ValidPass1')
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(screen.getByText(/network error/i)).toBeInTheDocument()
      })
    })

    it('displays unexpected error when server returns unknown response', async () => {
      const user = userEvent.setup()
      globalThis.fetch = vi.fn().mockResolvedValueOnce({
        status: 400,
        json: () => Promise.resolve({}),
      }) as Mock

      renderSignUp()

      await user.type(
        screen.getByLabelText(/e-mail address/i),
        'test@example.com'
      )
      await user.type(getPasswordInput(), 'ValidPass1')
      await user.type(getConfirmPasswordInput(), 'ValidPass1')
      await user.click(screen.getByRole('button', { name: /create account/i }))

      await waitFor(() => {
        expect(
          screen.getByText(/an unexpected error occurred/i)
        ).toBeInTheDocument()
      })
    })
  })

  describe('Social Auth Error Handling', () => {
    it('displays error when redirected with error=exists param', () => {
      renderSignUp(['/signup?error=exists'])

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
      renderSignUp()

      await user.click(screen.getByRole('button', { name: /google/i }))

      expect(mockSignIn).toHaveBeenCalledWith('google')
    })

    it('calls signIn with twitter when Twitter button is clicked', async () => {
      const user = userEvent.setup()
      renderSignUp()

      await user.click(screen.getByRole('button', { name: /twitter/i }))

      expect(mockSignIn).toHaveBeenCalledWith('twitter')
    })

    it('renders Sign In link pointing to /sign-in', () => {
      renderSignUp()

      const signInLink = screen.getByRole('link', { name: /sign in/i })
      expect(signInLink).toBeInTheDocument()
      expect(signInLink).toHaveAttribute('href', '/sign-in')
    })
  })
})
