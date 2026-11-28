/**
 * TanStack Query Configuration
 *
 * Centralized QueryClient configuration with sensible defaults
 * for caching, retries, and stale time management.
 */

import { QueryClient } from '@tanstack/react-query'

// ============================================================================
// Configuration Constants
// ============================================================================

/** Default stale time in milliseconds (5 minutes) */
const DEFAULT_STALE_TIME = 5 * 60 * 1000

/** Default cache time (garbage collection) in milliseconds (10 minutes) */
const DEFAULT_GC_TIME = 10 * 60 * 1000

/** Maximum number of retry attempts for failed queries */
const MAX_RETRIES = 2

// ============================================================================
// QueryClient Factory
// ============================================================================

/**
 * Creates a configured QueryClient instance
 *
 * @returns Configured QueryClient
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data is considered fresh for 5 minutes
        staleTime: DEFAULT_STALE_TIME,
        // Keep unused data in cache for 10 minutes
        gcTime: DEFAULT_GC_TIME,
        // Retry failed requests up to 2 times
        retry: (failureCount, error) => {
          // Don't retry on 4xx errors (client errors)
          if (error instanceof Error && 'status' in error) {
            const status = (error as { status: number }).status
            if (status >= 400 && status < 500) {
              return false
            }
          }
          return failureCount < MAX_RETRIES
        },
        // Don't refetch on window focus for better UX
        refetchOnWindowFocus: false,
        // Refetch on mount if data is stale
        refetchOnMount: true,
      },
      mutations: {
        // Retry mutations once on failure
        retry: 1,
      },
    },
  })
}

// ============================================================================
// Default QueryClient Instance
// ============================================================================

/**
 * Default QueryClient instance for the application
 * Export a singleton to ensure consistent caching across the app
 */
export const queryClient = createQueryClient()

export default queryClient
