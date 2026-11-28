import express from 'express'
import type { Request, Response, Router as RouterType } from 'express'
import { hashPassword } from '../auth/password.ts'
import { createUser, getUserByQuery } from '../db/db-helper.js'
import { generateSlug } from 'random-word-slugs'

const { Router } = express

// ============================================================================
// Type Definitions
// ============================================================================

/** Request body for sign-up POST endpoint */
interface SignUpRequestBody {
  /** User's email address */
  email: string
  /** User's password (plain text, will be hashed) */
  password: string
  /** Optional username for profile slug generation */
  username?: string
}

/** User data structure from database */
interface User {
  _id: string
  email: string
  password?: string
  slug?: string
  username?: string
  [key: string]: unknown
}

/** Success response for sign-up (empty object with 201 status) */
type SignUpSuccessResponse = Record<string, never>

/** Error response when email already exists */
interface EmailExistsErrorResponse {
  email: string
}

/** Generic error response for server errors */
interface GenericErrorResponse {
  error: string
}

/** Combined response type for sign-up endpoint */
type SignUpResponse =
  | SignUpSuccessResponse
  | EmailExistsErrorResponse
  | GenericErrorResponse

/** Data structure for creating a new user */
interface CreateUserData {
  email: string
  password: string
  slug: string
  username: string
}

// ============================================================================
// Configuration
// ============================================================================

// ============================================================================
// Router Setup
// ============================================================================

const router: RouterType = Router()

// ============================================================================
// Route Handlers
// ============================================================================

/**
 * POST /sign-up
 * Creates a new user account with email, password, and optional username
 *
 * @body email - User's email address (must be unique)
 * @body password - User's password (will be hashed before storage)
 * @body username - Optional username for profile slug generation
 * @returns Empty object on success (201), or error response
 */
router.post(
  '/',
  async (
    req: Request<object, SignUpResponse, SignUpRequestBody>,
    res: Response<SignUpResponse>
  ): Promise<Response<SignUpResponse>> => {
    try {
      const { email, password, username }: SignUpRequestBody = req.body
      const [existingUser]: User[] = await getUserByQuery({ email })

      // Use provided username as slug base, or generate a random one
      let slug: string =
        username && username.trim()
          ? username.trim().toLowerCase().replace(/\s+/g, '-')
          : generateSlug()
      let [slugAlreadyExists]: User[] = await getUserByQuery({ slug })

      // If slug already exists, generate a unique one
      while (slugAlreadyExists) {
        slug =
          username && username.trim()
            ? `${username
                .trim()
                .toLowerCase()
                .replace(/\s+/g, '-')}-${Math.random()
                .toString(36)
                .substring(2, 6)}`
            : generateSlug()
        const [existingUsers]: User[] = await getUserByQuery({ slug })
        slugAlreadyExists = existingUsers
          ? existingUsers
          : (undefined as unknown as User)
      }

      if (existingUser) {
        return res.status(409).json({ email: 'Email already exists' })
      }

      const passHash: string = hashPassword(password)

      const userData: CreateUserData = {
        email,
        password: passHash,
        slug,
        username: username || '',
      }

      await createUser(userData)

      return res.status(201).json({})
    } catch (error: unknown) {
      console.error('Error during sign-up:', error)
      return res.status(500).json({ error: 'Internal server error' })
    }
  }
)

export default router
