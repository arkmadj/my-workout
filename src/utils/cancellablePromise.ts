/**
 * A cancellable promise abstraction using native AbortController API.
 *
 * This module provides utilities for creating promises that can be cancelled,
 * useful for scenarios like:
 * - Cancelling fetch requests when a component unmounts
 * - Aborting long-running operations when no longer needed
 * - Implementing request timeouts
 * - Preventing race conditions in async operations
 *
 * @module cancellablePromise
 */

// ============================================================================
// Types
// ============================================================================

/**
 * Result of a cancellable promise execution
 */
export interface CancellableResult<T> {
  /** The resolved value if successful */
  value?: T
  /** Whether the promise was cancelled */
  cancelled: boolean
  /** Error if the promise rejected (and wasn't cancelled) */
  error?: Error
}

/**
 * A promise wrapper that can be cancelled
 */
export interface CancellablePromise<T> {
  /** The underlying promise */
  promise: Promise<CancellableResult<T>>
  /** Function to cancel the promise */
  cancel: () => void
  /** The AbortSignal for external use (e.g., fetch requests) */
  signal: AbortSignal
  /** Whether the promise has been cancelled */
  isCancelled: () => boolean
}

/**
 * Options for creating a cancellable promise
 */
export interface CancellablePromiseOptions {
  /** Optional reason for cancellation (used in AbortSignal) */
  reason?: string
}

/**
 * Executor function type for cancellable promises
 * Similar to Promise executor but receives an AbortSignal
 */
export type CancellableExecutor<T> = (
  resolve: (value: T | PromiseLike<T>) => void,
  reject: (reason?: unknown) => void,
  signal: AbortSignal
) => void

// ============================================================================
// Error Classes
// ============================================================================

/**
 * Error thrown when a cancellable promise is cancelled
 */
export class CancellationError extends Error {
  /** Identifier for this error type */
  readonly name = 'CancellationError'

  constructor(message = 'Promise was cancelled') {
    super(message)
    // Maintains proper stack trace in V8 environments
    const V8Error = Error as ErrorConstructor & {
      captureStackTrace?: (
        target: object,
        constructor: abstract new (...args: never[]) => unknown
      ) => void
    }
    V8Error.captureStackTrace?.(this, CancellationError)
  }
}

/**
 * Type guard to check if an error is a CancellationError
 *
 * @param error - The error to check
 * @returns True if the error is a CancellationError
 */
export function isCancellationError(
  error: unknown
): error is CancellationError {
  return (
    error instanceof CancellationError ||
    (error instanceof Error && error.name === 'CancellationError')
  )
}

// ============================================================================
// Core Functions
// ============================================================================

/**
 * Creates a cancellable promise from an executor function.
 *
 * The executor receives an AbortSignal that can be used to:
 * - Check if cancellation was requested via `signal.aborted`
 * - Listen for cancellation via `signal.addEventListener('abort', ...)`
 * - Pass to fetch or other AbortSignal-aware APIs
 *
 * @param executor - Function that performs the async operation
 * @param options - Optional configuration
 * @returns A CancellablePromise object with promise, cancel, and signal
 *
 * @example
 * ```typescript
 * // Basic usage
 * const { promise, cancel } = makeCancellable((resolve, reject, signal) => {
 *   const timeoutId = setTimeout(() => resolve('done'), 1000)
 *   signal.addEventListener('abort', () => clearTimeout(timeoutId))
 * })
 *
 * // Cancel after 500ms
 * setTimeout(cancel, 500)
 *
 * const result = await promise
 * if (result.cancelled) {
 *   console.log('Operation was cancelled')
 * }
 * ```
 */
export function makeCancellable<T>(
  executor: CancellableExecutor<T>,
  options: CancellablePromiseOptions = {}
): CancellablePromise<T> {
  const controller = new AbortController()
  const { signal } = controller

  const promise = new Promise<CancellableResult<T>>((resolve) => {
    // Handle abort
    signal.addEventListener('abort', () => {
      resolve({ cancelled: true })
    })

    // Execute the user's function
    try {
      executor(
        (value) => {
          if (!signal.aborted) {
            Promise.resolve(value).then(
              (resolvedValue) =>
                resolve({ value: resolvedValue, cancelled: false }),
              (error) =>
                resolve({
                  cancelled: false,
                  error:
                    error instanceof Error ? error : new Error(String(error)),
                })
            )
          }
        },
        (reason) => {
          if (!signal.aborted) {
            resolve({
              cancelled: false,
              error:
                reason instanceof Error ? reason : new Error(String(reason)),
            })
          }
        },
        signal
      )
    } catch (error) {
      if (!signal.aborted) {
        resolve({
          cancelled: false,
          error: error instanceof Error ? error : new Error(String(error)),
        })
      }
    }
  })

  return {
    promise,
    cancel: () => controller.abort(options.reason ?? 'Cancelled'),
    signal,
    isCancelled: () => signal.aborted,
  }
}

/**
 * Wraps an existing promise to make it cancellable.
 *
 * Note: This does NOT actually cancel the underlying operation,
 * it only prevents the promise from resolving/rejecting after cancellation.
 * For true cancellation, use `makeCancellable` with an AbortSignal-aware operation.
 *
 * @param promise - The promise to wrap
 * @param options - Optional configuration
 * @returns A CancellablePromise object
 *
 * @example
 * ```typescript
 * const { promise: cancellable, cancel } = wrapCancellable(
 *   fetch('/api/data').then(r => r.json())
 * )
 *
 * // Cancel if user navigates away
 * window.addEventListener('beforeunload', cancel)
 *
 * const result = await cancellable
 * if (!result.cancelled) {
 *   console.log(result.value)
 * }
 * ```
 */
export function wrapCancellable<T>(
  promise: Promise<T>,
  options: CancellablePromiseOptions = {}
): CancellablePromise<T> {
  return makeCancellable<T>((resolve, reject) => {
    promise.then(resolve, reject)
  }, options)
}

/**
 * Creates a cancellable delay/timeout.
 *
 * @param ms - Milliseconds to wait
 * @param options - Optional configuration
 * @returns A CancellablePromise that resolves after the delay
 *
 * @example
 * ```typescript
 * const { promise, cancel } = delay(5000)
 *
 * // Cancel the delay early
 * setTimeout(cancel, 2000)
 *
 * const result = await promise
 * console.log(result.cancelled ? 'Cancelled early' : 'Delay completed')
 * ```
 */
export function delay(
  ms: number,
  options: CancellablePromiseOptions = {}
): CancellablePromise<void> {
  return makeCancellable<void>((resolve, _reject, signal) => {
    const timeoutId = setTimeout(() => resolve(), ms)
    signal.addEventListener('abort', () => clearTimeout(timeoutId))
  }, options)
}

/**
 * Creates a cancellable fetch wrapper.
 *
 * This properly cancels the underlying fetch request using AbortSignal.
 *
 * @param input - The fetch URL or Request object
 * @param init - Optional fetch options
 * @returns A CancellablePromise with the Response
 *
 * @example
 * ```typescript
 * const { promise, cancel } = cancellableFetch('/api/users')
 *
 * // Cancel request after 5 seconds
 * setTimeout(cancel, 5000)
 *
 * const result = await promise
 * if (!result.cancelled && !result.error) {
 *   const data = await result.value.json()
 *   console.log(data)
 * }
 * ```
 */
export function cancellableFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): CancellablePromise<Response> {
  return makeCancellable<Response>((resolve, reject, signal) => {
    fetch(input, { ...init, signal })
      .then(resolve)
      .catch((error) => {
        // Don't reject if it was aborted - the abort handler will resolve with cancelled: true
        if (error.name !== 'AbortError') {
          reject(error)
        }
      })
  })
}

/**
 * Races multiple cancellable promises, cancelling the losers.
 *
 * When one promise resolves or rejects, all others are cancelled.
 *
 * @param cancellables - Array of CancellablePromise objects
 * @returns A CancellablePromise that resolves/rejects with the first result
 *
 * @example
 * ```typescript
 * const fastest = race([
 *   cancellableFetch('/api/server1/data'),
 *   cancellableFetch('/api/server2/data'),
 * ])
 *
 * const result = await fastest.promise
 * // The slower request was automatically cancelled
 * ```
 */
export function race<T>(
  cancellables: CancellablePromise<T>[]
): CancellablePromise<T> {
  const controller = new AbortController()

  const cancelAll = () => {
    cancellables.forEach((c) => c.cancel())
    controller.abort()
  }

  const promise = new Promise<CancellableResult<T>>((resolve) => {
    controller.signal.addEventListener('abort', () => {
      resolve({ cancelled: true })
    })

    let settled = false

    cancellables.forEach((cancellable) => {
      cancellable.promise.then((result) => {
        if (!settled && !controller.signal.aborted) {
          settled = true
          // Cancel all other promises
          cancellables.forEach((c) => {
            if (c !== cancellable) c.cancel()
          })
          resolve(result)
        }
      })
    })
  })

  return {
    promise,
    cancel: cancelAll,
    signal: controller.signal,
    isCancelled: () => controller.signal.aborted,
  }
}

/**
 * Waits for all cancellable promises to settle (resolve or reject).
 *
 * If cancelled, all pending promises are cancelled.
 *
 * @param cancellables - Array of CancellablePromise objects
 * @returns A CancellablePromise with array of results
 *
 * @example
 * ```typescript
 * const { promise, cancel } = all([
 *   cancellableFetch('/api/users'),
 *   cancellableFetch('/api/posts'),
 * ])
 *
 * const result = await promise
 * if (!result.cancelled) {
 *   const [users, posts] = result.value
 * }
 * ```
 */
export function all<T>(
  cancellables: CancellablePromise<T>[]
): CancellablePromise<CancellableResult<T>[]> {
  const controller = new AbortController()

  const cancelAll = () => {
    cancellables.forEach((c) => c.cancel())
    controller.abort()
  }

  const promise = new Promise<CancellableResult<CancellableResult<T>[]>>(
    (resolve) => {
      controller.signal.addEventListener('abort', () => {
        resolve({ cancelled: true })
      })

      Promise.all(cancellables.map((c) => c.promise)).then((results) => {
        if (!controller.signal.aborted) {
          resolve({ value: results, cancelled: false })
        }
      })
    }
  )

  return {
    promise,
    cancel: cancelAll,
    signal: controller.signal,
    isCancelled: () => controller.signal.aborted,
  }
}
