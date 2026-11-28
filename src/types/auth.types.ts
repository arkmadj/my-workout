/**
 * Authentication Context Types
 *
 * Strong type definitions for the AuthContext, including state, actions,
 * and all related data structures for authentication management.
 */

// ============================================================================
// Session Types
// ============================================================================

/** Auth providers supported by the application */
export type UserProvider = 'local' | 'google' | 'twitter'

/** Session user data from the API */
export interface SessionUser {
  /** User's email address (optional - Twitter users may not have email) */
  email?: string
  /** User's display name (optional) */
  username?: string
  /** User's URL slug for profile (optional) */
  slug?: string
  /** The authentication provider used for this user */
  provider?: UserProvider
}

/** Session data structure returned from the session API */
export interface SessionData {
  /** The authenticated user data */
  user: SessionUser
}

/**
 * Session state can be:
 * - undefined: Initial loading state (session check hasn't completed)
 * - null: No authenticated session (user is logged out)
 * - SessionData: Active authenticated session
 */
export type SessionState = SessionData | null | undefined

// ============================================================================
// Authentication Action Types
// ============================================================================

/** Supported OAuth providers */
export type OAuthProvider = 'google' | 'twitter'

/** Credentials-based authentication provider */
export type CredentialsProvider = 'credentials'

/** All supported authentication providers */
export type AuthProvider = OAuthProvider | CredentialsProvider

/** Credentials for sign-in with username/password */
export interface SignInCredentials {
  /** User's username or email */
  username: string
  /** User's password */
  password: string
}

/** Result returned from a credentials sign-in attempt */
export interface SignInResult {
  /** Whether the sign-in was successful */
  ok: boolean
  /** Error message if sign-in failed */
  error?: string
}

// ============================================================================
// Auth Context State
// ============================================================================

/** Authentication state managed by the context */
export interface AuthState {
  /** Current session data (undefined while loading, null if not authenticated) */
  session: SessionState
  /** Whether the initial session check is in progress */
  loading: boolean
}

// ============================================================================
// Auth Context Actions
// ============================================================================

/** Authentication actions available through the context */
export interface AuthActions {
  /**
   * Sign in with a provider
   * @param provider - The auth provider to use (undefined redirects to sign-in page)
   * @param credentials - Required when provider is 'credentials'
   * @returns SignInResult for credentials, void for OAuth (redirect)
   */
  signIn: (
    provider?: AuthProvider,
    credentials?: SignInCredentials
  ) => Promise<SignInResult | void>

  /**
   * Sign out the current user
   * Clears the session and redirects to home page
   */
  signOut: () => Promise<void>

  /**
   * Re-check the current session state
   * Useful for refreshing session data after certain operations
   */
  checkSession: () => Promise<void>
}

// ============================================================================
// Auth Context Value
// ============================================================================

/** Complete AuthContext value combining state and actions */
export interface AuthContextValue extends AuthState, AuthActions {}

// ============================================================================
// Hook Return Types
// ============================================================================

/** Authentication status string */
export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

/** Return type from useSession hook */
export interface UseSessionReturn {
  /** Session data (null if not authenticated, undefined while loading) */
  data: SessionState
  /** Current authentication status */
  status: AuthStatus
}

/** Return type from useAuth hook (same as AuthContextValue) */
export type UseAuthReturn = AuthContextValue

// ============================================================================
// API Response Types
// ============================================================================

/** Session API response structure */
export interface SessionApiResponse {
  /** User data if authenticated */
  user?: SessionUser
}

/** Login API error response */
export interface LoginApiError {
  /** Error message */
  message: string
}

/** Login API response (success returns user data) */
export interface LoginApiResponse {
  /** User data on success */
  user?: SessionUser
}
