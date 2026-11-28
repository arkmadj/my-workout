import type { ReactElement } from 'react'
import { useParams } from 'react-router-dom'
import Layout from '@/components/layout/Layout/Layout'
import useGetUserBySlug from '@/features/profile/hooks/useGetUserBySlug'
import FullscreenLoader from '@/components/feedback/FullscreenLoader'
import ProfileBySlug from '@/features/profile/components/PublicProfile/PublicProfile'
import Header from '@/features/profile/components/PublicProfileHeader/PublicProfileHeader'
import type { UseGetUserBySlugReturn } from '@/types/profile.types'

// ============================================================================
// Types
// ============================================================================

/** URL parameters for the UserProfile route */
interface UserProfileParams {
  slug?: string
  [key: string]: string | undefined
}

// ============================================================================
// Component
// ============================================================================

/**
 * UserProfile page component displaying a public user profile.
 *
 * This page is accessible via /u/:slug and displays:
 * - User profile header with share functionality
 * - Activity calendar (if workouts exist)
 * - Workout history table
 *
 * @returns The rendered user profile page
 */
export default function UserProfile(): ReactElement {
  // Get slug from URL params
  const { slug } = useParams<UserProfileParams>()

  // Fetch user data by slug
  const request: UseGetUserBySlugReturn = useGetUserBySlug(slug)
  const { isLoading, workouts } = request

  return (
    <Layout>
      <Header slug={slug} />
      <FullscreenLoader isVisible={isLoading} />
      <ProfileBySlug workouts={workouts} />
    </Layout>
  )
}
