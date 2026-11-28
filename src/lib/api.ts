/**
 * Centralized API layer for HTTP requests
 *
 * Provides type-safe fetch wrappers with consistent error handling
 * for use with TanStack Query
 */

// ============================================================================
// Types
// ============================================================================

/** Custom API error with status code */
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

/** Base fetch options */
interface FetchOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
}

// ============================================================================
// Base Fetch Functions
// ============================================================================

/**
 * Base fetch function with error handling
 * @param url - API endpoint URL
 * @param options - Fetch options
 * @returns Promise resolving to response data
 * @throws ApiError on non-ok responses
 */
async function baseFetch<T>(
  url: string,
  options: FetchOptions = {}
): Promise<T> {
  const { body, headers, ...restOptions } = options

  const fetchOptions: RequestInit = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    ...restOptions,
  }

  if (body !== undefined) {
    fetchOptions.body = JSON.stringify(body)
  }

  const response = await fetch(url, fetchOptions)

  if (!response.ok) {
    let errorData: unknown
    try {
      errorData = await response.json()
    } catch {
      errorData = null
    }
    throw new ApiError(
      `API Error: ${response.status} ${response.statusText}`,
      response.status,
      errorData
    )
  }

  return response.json() as Promise<T>
}

// ============================================================================
// HTTP Method Wrappers
// ============================================================================

/**
 * GET request
 */
export function get<T>(
  url: string,
  options?: Omit<FetchOptions, 'method' | 'body'>
): Promise<T> {
  return baseFetch<T>(url, { ...options, method: 'GET' })
}

/**
 * POST request
 */
export function post<T>(
  url: string,
  body?: unknown,
  options?: Omit<FetchOptions, 'method' | 'body'>
): Promise<T> {
  return baseFetch<T>(url, { ...options, method: 'POST', body })
}

/**
 * PUT request
 */
export function put<T>(
  url: string,
  body?: unknown,
  options?: Omit<FetchOptions, 'method' | 'body'>
): Promise<T> {
  return baseFetch<T>(url, { ...options, method: 'PUT', body })
}

/**
 * DELETE request
 */
export function del<T>(
  url: string,
  options?: Omit<FetchOptions, 'method' | 'body'>
): Promise<T> {
  return baseFetch<T>(url, { ...options, method: 'DELETE' })
}

// ============================================================================
// API Endpoints
// ============================================================================

export const api = {
  get,
  post,
  put,
  delete: del,
}

export default api
