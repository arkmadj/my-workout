import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
  type ReactElement,
} from 'react'
import type {
  AuthContextValue,
  AuthProvider,
  AuthStatus,
  SessionData,
  SessionState,
  SignInCredentials,
  SignInResult,
  UseSessionReturn,
  SessionApiResponse,
  LoginApiError,
} from '@/types/auth.types'

// ============================================================================
// Context Creation
// ============================================================================

/**
 * AuthContext provides authentication state and actions throughout the app.
 * Initialized as null - consumers must be wrapped in AuthProvider.
 */
const AuthContext = createContext<AuthContextValue | null>(null)

// ============================================================================
// Provider Props
// ============================================================================

/** Props for the AuthProvider component */
interface AuthProviderProps {
  /** Child components that will have access to the auth context */
  children: ReactNode
}

// ============================================================================
// AuthProvider Component
// ============================================================================

/**
 * AuthProvider manages authentication state and provides auth actions.
 *
 * Features:
 * - Automatic session checking on mount
 * - Support for credentials and OAuth sign-in
 * - Session persistence across page refreshes
 *
 * @param props - Provider props including children
 * @returns Provider component wrapping children with auth context
 */
export function AuthProvider({ children }: AuthProviderProps): ReactElement {
  // Session state: undefined = loading, null = not authenticated, SessionData = authenticated
  const [session, setSession] = useState<SessionState>(undefined)
  const [loading, setLoading] = useState<boolean>(true)

  /**
   * Check current session status with the API
   * Updates session state based on response
   */
  const checkSession = async (): Promise<void> => {
    try {
      const response = await fetch('/api/auth/session', {
        credentials: 'include',
      })
      if (response.ok) {
        const data: SessionApiResponse = await response.json()
        // Cast to SessionData when user exists, otherwise set to null
        setSession(data.user ? (data as SessionData) : null)
      } else {
        setSession(null)
      }
    } catch (error) {
      console.error('Error checking session:', error)
      setSession(null)
    } finally {
      setLoading(false)
    }
  }

  // Check session on mount
  useEffect(() => {
    checkSession()
  }, [])

  /**
   * Sign in with a provider
   *
   * @param provider - Auth provider (undefined redirects to sign-in page)
   * @param credentials - Required for 'credentials' provider
   * @returns SignInResult for credentials, void for OAuth (redirect)
   */
  const signIn = async (
    provider?: AuthProvider,
    credentials?: SignInCredentials
  ): Promise<SignInResult | void> => {
    // If no provider specified, redirect to sign-in page
    if (!provider) {
      window.location.href = '/sign-in'
      return
    }

    if (provider === 'credentials') {
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials),
          credentials: 'include',
        })
        if (response.ok) {
          await checkSession()
          return { ok: true }
        } else {
          const error: LoginApiError = await response.json()
          return { ok: false, error: error.message }
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'Unknown error'
        return { ok: false, error: errorMessage }
      }
    } else {
      // OAuth providers - redirect to backend
      window.location.href = `/api/auth/${provider}`
    }
  }

  /**
   * Sign out the current user
   * Clears session and redirects to home page
   */
  const signOut = async (): Promise<void> => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      })
      setSession(null)
      window.location.href = '/'
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  const contextValue: AuthContextValue = {
    session,
    loading,
    signIn,
    signOut,
    checkSession,
  }

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  )
}

// ============================================================================
// Custom Hooks
// ============================================================================

/**
 * Hook to access session data and authentication status.
 *
 * @returns Session data and status
 * @throws Error if used outside of AuthProvider
 */
export function useSession(): UseSessionReturn {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useSession must be used within an AuthProvider')
  }

  const status: AuthStatus = context.loading
    ? 'loading'
    : context.session
      ? 'authenticated'
      : 'unauthenticated'

  return {
    data: context.session,
    status,
  }
}

/**
 * Hook to access the full auth context including actions.
 *
 * @returns Complete auth context value with state and actions
 * @throws Error if used outside of AuthProvider
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
