import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  CancellationError,
  isCancellationError,
  makeCancellable,
  wrapCancellable,
  delay,
  cancellableFetch,
  race,
  all,
} from '@/utils/cancellablePromise'

// ============================================================================
// CancellationError Tests
// ============================================================================

describe('CancellationError', () => {
  describe('constructor', () => {
    it('creates error with default message', () => {
      const error = new CancellationError()
      expect(error.message).toBe('Promise was cancelled')
      expect(error.name).toBe('CancellationError')
    })

    it('creates error with custom message', () => {
      const error = new CancellationError('Custom cancellation reason')
      expect(error.message).toBe('Custom cancellation reason')
      expect(error.name).toBe('CancellationError')
    })

    it('is an instance of Error', () => {
      const error = new CancellationError()
      expect(error).toBeInstanceOf(Error)
    })

    it('is an instance of CancellationError', () => {
      const error = new CancellationError()
      expect(error).toBeInstanceOf(CancellationError)
    })

    it('has proper stack trace', () => {
      const error = new CancellationError()
      expect(error.stack).toBeDefined()
    })
  })
})

// ============================================================================
// isCancellationError Tests
// ============================================================================

describe('isCancellationError', () => {
  describe('true cases', () => {
    it('returns true for CancellationError instance', () => {
      const error = new CancellationError()
      expect(isCancellationError(error)).toBe(true)
    })

    it('returns true for error with name CancellationError', () => {
      const error = new Error('test')
      error.name = 'CancellationError'
      expect(isCancellationError(error)).toBe(true)
    })
  })

  describe('false cases', () => {
    it('returns false for regular Error', () => {
      const error = new Error('test')
      expect(isCancellationError(error)).toBe(false)
    })

    it('returns false for null', () => {
      expect(isCancellationError(null)).toBe(false)
    })

    it('returns false for undefined', () => {
      expect(isCancellationError(undefined)).toBe(false)
    })

    it('returns false for string', () => {
      expect(isCancellationError('CancellationError')).toBe(false)
    })

    it('returns false for object without name property', () => {
      expect(isCancellationError({ message: 'test' })).toBe(false)
    })

    it('returns false for TypeError', () => {
      const error = new TypeError('test')
      expect(isCancellationError(error)).toBe(false)
    })
  })
})

// ============================================================================
// makeCancellable Tests
// ============================================================================

describe('makeCancellable', () => {
  describe('structure', () => {
    it('returns object with promise, cancel, signal, and isCancelled', () => {
      const cancellable = makeCancellable((resolve) => resolve('test'))

      expect(cancellable.promise).toBeInstanceOf(Promise)
      expect(typeof cancellable.cancel).toBe('function')
      expect(cancellable.signal).toBeInstanceOf(AbortSignal)
      expect(typeof cancellable.isCancelled).toBe('function')
    })

    it('isCancelled returns false initially', () => {
      const cancellable = makeCancellable((resolve) => resolve('test'))
      expect(cancellable.isCancelled()).toBe(false)
    })
  })

  describe('resolution', () => {
    it('resolves with value when not cancelled', async () => {
      const cancellable = makeCancellable<string>((resolve) => {
        resolve('success')
      })

      const result = await cancellable.promise
      expect(result).toEqual({ value: 'success', cancelled: false })
    })

    it('resolves with async value', async () => {
      const cancellable = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('async value'), 10)
      })

      const result = await cancellable.promise
      expect(result).toEqual({ value: 'async value', cancelled: false })
    })

    it('resolves with PromiseLike value', async () => {
      const cancellable = makeCancellable<string>((resolve) => {
        resolve(Promise.resolve('promised value'))
      })

      const result = await cancellable.promise
      expect(result).toEqual({ value: 'promised value', cancelled: false })
    })
  })

  describe('rejection', () => {
    it('captures rejection as error in result', async () => {
      const cancellable = makeCancellable<string>((_resolve, reject) => {
        reject(new Error('failure'))
      })

      const result = await cancellable.promise
      expect(result.cancelled).toBe(false)
      expect(result.error).toBeInstanceOf(Error)
      expect(result.error?.message).toBe('failure')
    })

    it('converts non-Error rejection to Error', async () => {
      const cancellable = makeCancellable<string>((_resolve, reject) => {
        reject('string error')
      })

      const result = await cancellable.promise
      expect(result.cancelled).toBe(false)
      expect(result.error).toBeInstanceOf(Error)
      expect(result.error?.message).toBe('string error')
    })

    it('handles synchronous throw in executor', async () => {
      const cancellable = makeCancellable<string>(() => {
        throw new Error('sync throw')
      })

      const result = await cancellable.promise
      expect(result.cancelled).toBe(false)
      expect(result.error?.message).toBe('sync throw')
    })

    it('converts non-Error throw to Error', async () => {
      const cancellable = makeCancellable<string>(() => {
        throw 'thrown string'
      })

      const result = await cancellable.promise
      expect(result.error?.message).toBe('thrown string')
    })
  })

  describe('cancellation', () => {
    it('resolves with cancelled: true when cancel is called', async () => {
      const cancellable = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('should not resolve'), 100)
      })

      cancellable.cancel()
      const result = await cancellable.promise
      expect(result).toEqual({ cancelled: true })
    })

    it('isCancelled returns true after cancel is called', () => {
      const cancellable = makeCancellable((resolve) => resolve('test'))
      cancellable.cancel()
      expect(cancellable.isCancelled()).toBe(true)
    })

    it('signal is aborted after cancel', () => {
      const cancellable = makeCancellable((resolve) => resolve('test'))
      expect(cancellable.signal.aborted).toBe(false)
      cancellable.cancel()
      expect(cancellable.signal.aborted).toBe(true)
    })

    it('cancellation prevents resolution after cancel', async () => {
      let resolveFunc: ((value: string) => void) | null = null
      const cancellable = makeCancellable<string>((resolve) => {
        resolveFunc = resolve
      })

      cancellable.cancel()
      resolveFunc!('late resolve')

      const result = await cancellable.promise
      expect(result.cancelled).toBe(true)
      expect(result.value).toBeUndefined()
    })

    it('cancellation prevents rejection after cancel', async () => {
      let rejectFunc: ((reason?: unknown) => void) | null = null
      const cancellable = makeCancellable<string>((_resolve, reject) => {
        rejectFunc = reject
      })

      cancellable.cancel()
      rejectFunc!(new Error('late rejection'))

      const result = await cancellable.promise
      expect(result.cancelled).toBe(true)
      expect(result.error).toBeUndefined()
    })

    it('cancel called multiple times is safe', async () => {
      const cancellable = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('test'), 100)
      })

      cancellable.cancel()
      cancellable.cancel()
      cancellable.cancel()

      const result = await cancellable.promise
      expect(result.cancelled).toBe(true)
    })

    it('executor receives signal for cleanup', async () => {
      const cleanupFn = vi.fn()
      const cancellable = makeCancellable<string>(
        (resolve, _reject, signal) => {
          signal.addEventListener('abort', cleanupFn)
          setTimeout(() => resolve('test'), 100)
        }
      )

      cancellable.cancel()
      await cancellable.promise
      expect(cleanupFn).toHaveBeenCalled()
    })
  })

  describe('options', () => {
    it('accepts custom cancellation reason', () => {
      const cancellable = makeCancellable((resolve) => resolve('test'), {
        reason: 'User requested cancellation',
      })

      expect(cancellable.signal).toBeInstanceOf(AbortSignal)
    })
  })
})

// ============================================================================
// wrapCancellable Tests
// ============================================================================

describe('wrapCancellable', () => {
  describe('resolution', () => {
    it('wraps a resolved promise', async () => {
      const originalPromise = Promise.resolve('wrapped value')
      const cancellable = wrapCancellable(originalPromise)

      const result = await cancellable.promise
      expect(result).toEqual({ value: 'wrapped value', cancelled: false })
    })

    it('wraps a delayed promise', async () => {
      const delayedPromise = new Promise<string>((resolve) => {
        setTimeout(() => resolve('delayed'), 10)
      })
      const cancellable = wrapCancellable(delayedPromise)

      const result = await cancellable.promise
      expect(result).toEqual({ value: 'delayed', cancelled: false })
    })
  })

  describe('rejection', () => {
    it('wraps a rejected promise', async () => {
      const rejectedPromise = Promise.reject(new Error('wrapped error'))
      const cancellable = wrapCancellable(rejectedPromise)

      const result = await cancellable.promise
      expect(result.cancelled).toBe(false)
      expect(result.error?.message).toBe('wrapped error')
    })
  })

  describe('cancellation', () => {
    it('can be cancelled before resolution', async () => {
      const neverResolves = new Promise<string>(() => {})
      const cancellable = wrapCancellable(neverResolves)

      cancellable.cancel()
      const result = await cancellable.promise
      expect(result.cancelled).toBe(true)
    })

    it('returns cancelled result even if underlying promise resolves', async () => {
      let resolveUnderlying: ((value: string) => void) | null = null
      const delayedPromise = new Promise<string>((resolve) => {
        resolveUnderlying = resolve
      })
      const cancellable = wrapCancellable(delayedPromise)

      cancellable.cancel()
      resolveUnderlying!('too late')

      const result = await cancellable.promise
      expect(result.cancelled).toBe(true)
    })
  })
})

// ============================================================================
// delay Tests
// ============================================================================

describe('delay', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('resolution', () => {
    it('resolves after specified delay', async () => {
      const { promise } = delay(1000)

      vi.advanceTimersByTime(1000)
      const result = await promise
      expect(result).toEqual({ value: undefined, cancelled: false })
    })

    it('does not resolve before delay completes', async () => {
      const { promise } = delay(1000)
      let resolved = false

      promise.then(() => {
        resolved = true
      })

      vi.advanceTimersByTime(999)
      await Promise.resolve()
      expect(resolved).toBe(false)
    })
  })

  describe('cancellation', () => {
    it('can be cancelled before delay completes', async () => {
      const { promise, cancel } = delay(1000)

      cancel()
      const result = await promise
      expect(result.cancelled).toBe(true)
    })

    it('clears timeout when cancelled', async () => {
      const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout')
      const { cancel, promise } = delay(1000)

      cancel()
      await promise
      expect(clearTimeoutSpy).toHaveBeenCalled()
    })
  })
})

// ============================================================================
// cancellableFetch Tests
// ============================================================================

describe('cancellableFetch', () => {
  const mockFetch = vi.fn()

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch)
    mockFetch.mockReset()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('resolution', () => {
    it('resolves with response on successful fetch', async () => {
      const mockResponse = new Response('{"data": "test"}', { status: 200 })
      mockFetch.mockResolvedValue(mockResponse)

      const { promise } = cancellableFetch('/api/test')
      const result = await promise

      expect(result.cancelled).toBe(false)
      expect(result.value).toBe(mockResponse)
    })

    it('passes signal to fetch', async () => {
      mockFetch.mockResolvedValue(new Response())

      const { promise, signal } = cancellableFetch('/api/test')
      await promise

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({ signal })
      )
    })

    it('passes init options to fetch', async () => {
      mockFetch.mockResolvedValue(new Response())

      const { promise } = cancellableFetch('/api/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      await promise

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })
      )
    })
  })

  describe('rejection', () => {
    it('captures network errors', async () => {
      mockFetch.mockRejectedValue(new Error('Network failure'))

      const { promise } = cancellableFetch('/api/test')
      const result = await promise

      expect(result.cancelled).toBe(false)
      expect(result.error?.message).toBe('Network failure')
    })
  })

  describe('cancellation', () => {
    it('returns cancelled result when aborted', async () => {
      const abortError = new Error('AbortError')
      abortError.name = 'AbortError'
      mockFetch.mockRejectedValue(abortError)

      const { promise, cancel } = cancellableFetch('/api/test')
      cancel()

      const result = await promise
      expect(result.cancelled).toBe(true)
    })
  })
})

// ============================================================================
// race Tests
// ============================================================================

describe('race', () => {
  describe('resolution', () => {
    it('resolves with first completed promise result', async () => {
      const first = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('first'), 10)
      })
      const second = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('second'), 100)
      })

      const { promise } = race([first, second])

      // Manually trigger resolution
      await new Promise((r) => setTimeout(r, 20))
      const result = await promise

      expect(result.value).toBe('first')
      expect(result.cancelled).toBe(false)
    })

    it('cancels losing promises', async () => {
      const first = makeCancellable<string>((resolve) => {
        resolve('first')
      })
      const second = makeCancellable<string>((resolve) => {
        setTimeout(() => {
          resolve('second')
        }, 100)
      })

      const { promise } = race([first, second])
      await promise

      expect(second.isCancelled()).toBe(true)
    })
  })

  describe('cancellation', () => {
    it('can be cancelled externally', async () => {
      const first = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('first'), 100)
      })
      const second = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('second'), 100)
      })

      const raced = race([first, second])
      raced.cancel()

      const result = await raced.promise
      expect(result.cancelled).toBe(true)
    })

    it('cancels all promises when cancelled externally', async () => {
      const first = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('first'), 100)
      })
      const second = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('second'), 100)
      })

      const raced = race([first, second])
      raced.cancel()
      await raced.promise

      expect(first.isCancelled()).toBe(true)
      expect(second.isCancelled()).toBe(true)
    })

    it('isCancelled returns correct state', async () => {
      const first = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('first'), 100)
      })

      const raced = race([first])
      expect(raced.isCancelled()).toBe(false)
      raced.cancel()
      expect(raced.isCancelled()).toBe(true)
    })
  })

  describe('edge cases', () => {
    it('handles empty array', async () => {
      const raced = race<string>([])
      raced.cancel()

      const result = await raced.promise
      expect(result.cancelled).toBe(true)
    })

    it('handles single promise', async () => {
      const single = makeCancellable<string>((resolve) => resolve('only'))
      const raced = race([single])

      const result = await raced.promise
      expect(result.value).toBe('only')
    })
  })
})

// ============================================================================
// all Tests
// ============================================================================

describe('all', () => {
  describe('resolution', () => {
    it('resolves with all results when all promises resolve', async () => {
      const first = makeCancellable<string>((resolve) => resolve('first'))
      const second = makeCancellable<string>((resolve) => resolve('second'))

      const { promise } = all([first, second])
      const result = await promise

      expect(result.cancelled).toBe(false)
      expect(result.value).toHaveLength(2)
      expect(result.value![0]).toEqual({ value: 'first', cancelled: false })
      expect(result.value![1]).toEqual({ value: 'second', cancelled: false })
    })

    it('resolves with results in correct order', async () => {
      const first = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('first'), 50)
      })
      const second = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('second'), 10)
      })

      const { promise } = all([first, second])
      const result = await promise

      expect(result.value![0].value).toBe('first')
      expect(result.value![1].value).toBe('second')
    })

    it('includes errors in results for rejected promises', async () => {
      const success = makeCancellable<string>((resolve) => resolve('success'))
      const failure = makeCancellable<string>((_resolve, reject) => {
        reject(new Error('failed'))
      })

      const { promise } = all([success, failure])
      const result = await promise

      expect(result.cancelled).toBe(false)
      expect(result.value![0].value).toBe('success')
      expect(result.value![1].error?.message).toBe('failed')
    })
  })

  describe('cancellation', () => {
    it('can be cancelled before all promises complete', async () => {
      const first = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('first'), 100)
      })
      const second = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('second'), 100)
      })

      const allPromise = all([first, second])
      allPromise.cancel()

      const result = await allPromise.promise
      expect(result.cancelled).toBe(true)
    })

    it('cancels all pending promises when cancelled', async () => {
      const first = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('first'), 100)
      })
      const second = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('second'), 100)
      })

      const allPromise = all([first, second])
      allPromise.cancel()
      await allPromise.promise

      expect(first.isCancelled()).toBe(true)
      expect(second.isCancelled()).toBe(true)
    })

    it('isCancelled returns correct state', async () => {
      const first = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('first'), 100)
      })

      const allPromise = all([first])
      expect(allPromise.isCancelled()).toBe(false)
      allPromise.cancel()
      expect(allPromise.isCancelled()).toBe(true)
    })
  })

  describe('edge cases', () => {
    it('handles empty array', async () => {
      const allPromise = all<string>([])
      const result = await allPromise.promise

      expect(result.cancelled).toBe(false)
      expect(result.value).toEqual([])
    })

    it('handles single promise', async () => {
      const single = makeCancellable<string>((resolve) => resolve('only'))
      const allPromise = all([single])

      const result = await allPromise.promise
      expect(result.value).toHaveLength(1)
      expect(result.value![0].value).toBe('only')
    })

    it('handles mixed resolved and cancelled inner promises', async () => {
      const resolved = makeCancellable<string>((resolve) => resolve('resolved'))
      const cancelled = makeCancellable<string>((resolve) => {
        setTimeout(() => resolve('should be cancelled'), 100)
      })
      cancelled.cancel()

      const allPromise = all([resolved, cancelled])
      const result = await allPromise.promise

      expect(result.cancelled).toBe(false)
      expect(result.value![0].value).toBe('resolved')
      expect(result.value![1].cancelled).toBe(true)
    })
  })
})
