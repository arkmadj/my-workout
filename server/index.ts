import 'dotenv/config'
import express from 'express'
import type { Express, Request, Response } from 'express'
import cors from 'cors'
import type { CorsOptions } from 'cors'
import session from 'express-session'
import type { SessionOptions } from 'express-session'
import passport from 'passport'
import passportLocal from 'passport-local'
import type { VerifyFunction, IVerifyOptions } from 'passport-local'
const LocalStrategy = passportLocal.Strategy
import passportGoogle from 'passport-google-oauth20'
import type {
  Profile as GoogleProfile,
  VerifyCallback,
} from 'passport-google-oauth20'
const GoogleStrategy = passportGoogle.Strategy
import { Strategy as TwitterStrategy } from '@superfaceai/passport-twitter-oauth2'
import type { Profile as TwitterProfile } from '@superfaceai/passport-twitter-oauth2'
import { hashPassword } from './auth/password.ts'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import type { Server } from 'http'

import { getUserByQuery, createUser } from './db/db-helper.js'
import exercisesRouter from './routes/exercises.ts'
import musclesRouter from './routes/muscles.ts'
import userRouter from './routes/user.js'
import workoutRouter from './routes/workout.ts'
import signUpRouter from './routes/sign-up.ts'
import { generateSlug } from 'random-word-slugs'

// ============================================================================
// Type Definitions
// ============================================================================

/** User data structure from database */
interface AppUser {
  _id: string
  email: string
  password?: string
  provider?: 'local' | 'google' | 'twitter'
  twitterId?: string
  slug?: string
  username?: string
  workouts?: unknown[]
  [key: string]: unknown
}

/** Express request with authenticated user */
type User = AppUser

// Make Passport's `req.user` carry our User shape
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface User extends AppUser {}
  }
}

/** Session user data for authenticated users */
interface SessionUser {
  email?: string
  username?: string
  slug?: string
  provider?: 'local' | 'google' | 'twitter'
}

/** Session response for authenticated users */
interface SessionResponse {
  user: SessionUser | null
}

/** Login success response */
interface LoginSuccessResponse {
  user: { email: string }
}

/** Login error response */
interface LoginErrorResponse {
  message: string
}

/** Combined login response type */
type LoginResponse = LoginSuccessResponse | LoginErrorResponse

/** Logout response */
interface LogoutResponse {
  success: boolean
}

/** Server error with code property */
interface ServerError extends Error {
  code?: string
}

// ============================================================================
// Module Setup
// ============================================================================

const __filename: string = fileURLToPath(import.meta.url)
const __dirname: string = dirname(__filename)

// ============================================================================
// Application Configuration
// ============================================================================

const app: Express = express()
const DEFAULT_PORT: number = parseInt(process.env.PORT ?? '3001', 10)
const MAX_PORT_ATTEMPTS: number = 10

// ============================================================================
// CORS Configuration
// ============================================================================

const corsOptions: CorsOptions = {
  origin:
    process.env.NODE_ENV === 'production'
      ? 'https://workout.lol'
      : 'http://localhost:3000',
  credentials: true,
}

// ============================================================================
// Session Configuration
// ============================================================================

const DEV_SESSION_SECRET = 'workout-dev-session-secret'

/**
 * A known default secret would let anyone forge session cookies, so production
 * refuses to start without a real one. Development falls back with a warning.
 */
const resolveSessionSecret = (): string => {
  const secret = process.env.SESSION_SECRET
  if (secret) return secret
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET must be set in production')
  }
  console.warn(
    '⚠️  SESSION_SECRET is not set; using an insecure development secret'
  )
  return DEV_SESSION_SECRET
}

const sessionOptions: SessionOptions = {
  secret: resolveSessionSecret(),
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  },
}

// ============================================================================
// Middleware Setup
// ============================================================================

app.use(cors(corsOptions))
app.use(express.json())
app.use(session(sessionOptions))
app.use(passport.initialize())
app.use(passport.session())

// ============================================================================
// Passport Local Strategy
// ============================================================================

const localVerifyFunction: VerifyFunction = async (
  username: string,
  password: string,
  done: (
    error: Error | null,
    user?: User | false,
    options?: IVerifyOptions
  ) => void
): Promise<void> => {
  try {
    const passHash: string = hashPassword(password)
    const [user]: User[] = await getUserByQuery({ email: username })
    if (user && user.password === passHash) {
      return done(null, user)
    }
    return done(null, false, { message: 'Invalid credentials' })
  } catch (err) {
    return done(err as Error)
  }
}

passport.use(
  new LocalStrategy(
    { usernameField: 'username', passwordField: 'password' },
    localVerifyFunction
  )
)

// ============================================================================
// Passport Google OAuth Strategy
// ============================================================================

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  const googleVerifyCallback = async (
    _accessToken: string,
    _refreshToken: string,
    profile: GoogleProfile,
    done: VerifyCallback
  ): Promise<void> => {
    try {
      const email: string = profile.emails?.[0]?.value ?? ''
      if (!email) {
        return done(null, false, { message: 'No email provided by Google' })
      }
      let [user]: User[] = await getUserByQuery({ email })

      if (!user) {
        let slug: string = generateSlug()
        let [slugExists]: User[] = await getUserByQuery({ slug })
        while (slugExists) {
          slug = generateSlug()
          ;[slugExists] = await getUserByQuery({ slug })
        }
        await createUser({ email, provider: 'google', slug })
        ;[user] = await getUserByQuery({ email })
      } else if (user.provider !== 'google') {
        return done(null, false, {
          message: 'Account exists with different provider',
        })
      }

      return done(null, user)
    } catch (err) {
      return done(err as Error)
    }
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: '/api/auth/google/callback',
      },
      googleVerifyCallback
    )
  )
}

// ============================================================================
// Passport Twitter/X OAuth 2.0 Strategy
// ============================================================================

if (process.env.TWITTER_CLIENT_ID && process.env.TWITTER_CLIENT_SECRET) {
  /**
   * Twitter/X OAuth 2.0 verify callback
   * Handles user lookup/creation when authenticating via Twitter/X
   *
   * X OAuth 2.0 uses PKCE (Proof Key for Code Exchange) for enhanced security.
   * The flow requires:
   * 1. Client ID and Client Secret from X Developer Portal
   * 2. OAuth 2.0 callback URL configured in X Developer Portal
   * 3. Scopes: 'tweet.read' and 'users.read' for basic profile access
   */
  const twitterVerifyCallback = async (
    _accessToken: string,
    _refreshToken: string,
    profile: TwitterProfile,
    done: VerifyCallback
  ): Promise<void> => {
    try {
      // X OAuth 2.0 may not always provide email - use Twitter ID as identifier
      const twitterId: string = profile.id
      const displayName: string = profile.displayName || profile.username || ''
      const username: string = profile.username || ''

      // First, try to find user by Twitter ID
      let [user]: User[] = await getUserByQuery({ twitterId })

      if (!user) {
        // Check if email is available and if a user with that email exists
        const email: string | undefined = profile.emails?.[0]?.value
        if (email) {
          const [existingUserWithEmail]: User[] = await getUserByQuery({
            email,
          })
          if (
            existingUserWithEmail &&
            existingUserWithEmail.provider !== 'twitter'
          ) {
            return done(null, false, {
              message: 'Account exists with different provider',
            })
          }
        }

        // Create new user with Twitter provider
        let slug: string = username || generateSlug()
        let [slugExists]: User[] = await getUserByQuery({ slug })
        while (slugExists) {
          slug = username
            ? `${username}-${Math.random().toString(36).substring(2, 6)}`
            : generateSlug()
          ;[slugExists] = await getUserByQuery({ slug })
        }

        // Create user with Twitter ID and optional email
        const newUserData: {
          twitterId: string
          provider: 'twitter'
          slug: string
          username: string
          email?: string
        } = {
          twitterId,
          provider: 'twitter',
          slug,
          username: displayName || username,
        }

        // Only include email if available
        const userEmail: string | undefined = profile.emails?.[0]?.value
        if (userEmail) {
          newUserData.email = userEmail
        }

        await createUser(newUserData)
        ;[user] = await getUserByQuery({ twitterId })
      } else if (user.provider !== 'twitter') {
        return done(null, false, {
          message: 'Account exists with different provider',
        })
      }

      return done(null, user)
    } catch (err) {
      return done(err as Error)
    }
  }

  passport.use(
    new TwitterStrategy(
      {
        clientID: process.env.TWITTER_CLIENT_ID,
        clientSecret: process.env.TWITTER_CLIENT_SECRET,
        callbackURL: '/api/auth/twitter/callback',
        clientType: 'confidential', // Server-side app with client secret
      },
      twitterVerifyCallback
    )
  )
}

// ============================================================================
// Passport Serialization
// ============================================================================

/**
 * Serialize user identifier to session
 * Uses email for local/Google users, Twitter ID prefixed for Twitter users
 */
passport.serializeUser(
  (
    user: Express.User,
    done: (err: Error | null, id?: string) => void
  ): void => {
    const typedUser = user as User
    // For Twitter users without email, use twitterId with prefix
    if (
      typedUser.provider === 'twitter' &&
      typedUser.twitterId &&
      !typedUser.email
    ) {
      done(null, `twitter:${typedUser.twitterId}`)
    } else {
      done(null, typedUser.email)
    }
  }
)

/**
 * Deserialize user from session identifier
 * Handles both email-based lookup and Twitter ID lookup
 */
passport.deserializeUser(
  async (
    identifier: string,
    done: (err: Error | null, user?: User | false | null) => void
  ): Promise<void> => {
    try {
      let user: User | undefined

      // Check if this is a Twitter user identifier
      if (identifier.startsWith('twitter:')) {
        const twitterId: string = identifier.substring(8)
        ;[user] = await getUserByQuery({ twitterId })
      } else {
        // Standard email-based lookup
        ;[user] = await getUserByQuery({ email: identifier })
      }

      done(null, user ?? null)
    } catch (err) {
      done(err as Error)
    }
  }
)

// ============================================================================
// Auth Routes
// ============================================================================

/**
 * GET /api/auth/session
 * Returns the current user's session information
 * Includes email (if available), username, slug, and provider
 */
app.get(
  '/api/auth/session',
  (req: Request, res: Response<SessionResponse>): void => {
    if (req.isAuthenticated() && req.user) {
      const sessionUser: SessionUser = {
        provider: req.user.provider,
        slug: req.user.slug,
        username: req.user.username,
      }
      // Only include email if available (Twitter users may not have email)
      if (req.user.email) {
        sessionUser.email = req.user.email
      }
      res.json({ user: sessionUser })
    } else {
      res.json({ user: null })
    }
  }
)

/**
 * POST /api/auth/login
 * Authenticates user with local strategy and returns user info
 */
app.post(
  '/api/auth/login',
  (req: Request, res: Response<LoginResponse>): void => {
    passport.authenticate(
      'local',
      (
        err: Error | null,
        user: User | false,
        info: IVerifyOptions | undefined
      ) => {
        // Handle unexpected server errors
        if (err) {
          console.error('Error during login:', err)
          return res.status(500).json({ message: 'Internal server error' })
        }

        // Handle authentication failure (invalid credentials)
        if (!user) {
          return res
            .status(401)
            .json({ message: info?.message || 'Invalid credentials' })
        }

        // Establish session for the authenticated user
        req.logIn(user, (loginErr: Error | null) => {
          if (loginErr) {
            console.error('Error establishing session:', loginErr)
            return res.status(500).json({ message: 'Internal server error' })
          }
          return res.json({ user: { email: user.email } })
        })
      }
    )(req, res)
  }
)

/**
 * POST /api/auth/logout
 * Logs out the current user and destroys their session
 */
app.post(
  '/api/auth/logout',
  (req: Request, res: Response<LogoutResponse>): void => {
    req.logout((): void => {
      res.json({ success: true })
    })
  }
)

/**
 * GET /api/auth/google
 * Initiates Google OAuth authentication flow
 */
app.get(
  '/api/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
)

/**
 * GET /api/auth/google/callback
 * Handles the Google OAuth callback and redirects appropriately
 */
app.get(
  '/api/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/sign-up?error=exists' }),
  (_req: Request, res: Response): void => {
    res.redirect('/profile')
  }
)

/**
 * GET /api/auth/twitter
 * Initiates Twitter/X OAuth 2.0 authentication flow
 *
 * OAuth 2.0 scopes:
 * - 'tweet.read': Basic read access (required by X API)
 * - 'users.read': Access to user profile data
 * - 'offline.access': Enables refresh token for long-lived sessions
 *
 * Note: X's OAuth 2.0 implementation uses PKCE (Proof Key for Code Exchange)
 * which is handled automatically by the passport-twitter-oauth2 strategy
 */
app.get(
  '/api/auth/twitter',
  passport.authenticate('twitter', {
    scope: ['tweet.read', 'users.read', 'offline.access'],
  })
)

/**
 * GET /api/auth/twitter/callback
 * Handles the Twitter/X OAuth 2.0 callback and redirects appropriately
 *
 * On success: Redirects to /profile
 * On failure: Redirects to /sign-up?error=exists (account exists with different provider)
 */
app.get(
  '/api/auth/twitter/callback',
  passport.authenticate('twitter', {
    failureRedirect: '/sign-up?error=exists',
  }),
  (_req: Request, res: Response): void => {
    res.redirect('/profile')
  }
)

// ============================================================================
// API Routes
// ============================================================================

app.use('/api/exercises', exercisesRouter)
app.use('/api/muscles', musclesRouter)
app.use('/api/user', userRouter)
app.use('/api/workout', workoutRouter)
app.use('/api/sign-up', signUpRouter)

// ============================================================================
// Health Check Endpoint
// ============================================================================

/**
 * GET /api/health
 * Returns server health status for monitoring and load balancers
 */
app.get('/api/health', (_req: Request, res: Response): void => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
})

// ============================================================================
// Static File Serving (Production)
// ============================================================================

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(join(__dirname, '../dist')))
  app.get('*', (_req: Request, res: Response): void => {
    res.sendFile(join(__dirname, '../dist/index.html'))
  })
}

// ============================================================================
// Server Startup
// ============================================================================

/**
 * Starts the server with automatic port fallback.
 * If the specified port is in use, tries the next port up to MAX_PORT_ATTEMPTS times.
 *
 * @param port - The port to attempt binding to
 * @param attempt - Current attempt number (1-based)
 * @returns The HTTP server instance
 */
function startServer(port: number, attempt: number = 1): Server {
  const server: Server = app
    .listen(port)
    .on('listening', (): void => {
      console.log(`Server running on port ${port}`)
    })
    .on('error', (err: ServerError): void => {
      if (err.code === 'EADDRINUSE') {
        if (attempt < MAX_PORT_ATTEMPTS) {
          const nextPort: number = port + 1
          console.log(`Port ${port} is in use, trying port ${nextPort}...`)
          startServer(nextPort, attempt + 1)
        } else {
          console.error(
            `Failed to find an available port after ${MAX_PORT_ATTEMPTS} attempts (tried ports ${DEFAULT_PORT}-${port})`
          )
          process.exit(1)
        }
      } else {
        console.error('Server error:', err)
        process.exit(1)
      }
    })

  return server
}

startServer(DEFAULT_PORT)
