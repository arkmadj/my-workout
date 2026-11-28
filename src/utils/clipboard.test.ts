import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { copyToClipboard, type CopyToClipboardResult } from '@/utils/clipboard'

// ============================================================================
// Test Setup
// ============================================================================

describe('copyToClipboard', () => {
  // Store original navigator.clipboard to restore after tests
  const originalClipboard = navigator.clipboard

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    // Restore original clipboard API
    Object.defineProperty(navigator, 'clipboard', {
      value: originalClipboard,
      configurable: true,
      writable: true,
    })
    vi.restoreAllMocks()
  })

  // ==========================================================================
  // Modern Clipboard API Tests
  // ==========================================================================

  describe('Modern Clipboard API', () => {
    it('returns success when clipboard writeText succeeds', async () => {
      const mockWriteText = vi.fn().mockResolvedValue(undefined)
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: mockWriteText },
        configurable: true,
        writable: true,
      })

      const result: CopyToClipboardResult = await copyToClipboard('test text')

      expect(result).toEqual({ success: true })
      expect(mockWriteText).toHaveBeenCalledWith('test text')
      expect(mockWriteText).toHaveBeenCalledTimes(1)
    })

    it('returns error when clipboard writeText throws an Error', async () => {
      const mockWriteText = vi
        .fn()
        .mockRejectedValue(new Error('Permission denied'))
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: mockWriteText },
        configurable: true,
        writable: true,
      })

      const result: CopyToClipboardResult = await copyToClipboard('test text')

      expect(result).toEqual({
        success: false,
        error: 'Permission denied',
      })
    })

    it('returns generic error when clipboard throws non-Error object', async () => {
      const mockWriteText = vi.fn().mockRejectedValue('string error')
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: mockWriteText },
        configurable: true,
        writable: true,
      })

      const result: CopyToClipboardResult = await copyToClipboard('test text')

      expect(result).toEqual({
        success: false,
        error: 'Unknown clipboard error',
      })
    })

    it('handles empty string input', async () => {
      const mockWriteText = vi.fn().mockResolvedValue(undefined)
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: mockWriteText },
        configurable: true,
        writable: true,
      })

      const result: CopyToClipboardResult = await copyToClipboard('')

      expect(result).toEqual({ success: true })
      expect(mockWriteText).toHaveBeenCalledWith('')
    })

    it('handles special characters and unicode', async () => {
      const mockWriteText = vi.fn().mockResolvedValue(undefined)
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: mockWriteText },
        configurable: true,
        writable: true,
      })
      const specialText = '🎉 Special chars: <>&"\'`\n\tTab'

      const result: CopyToClipboardResult = await copyToClipboard(specialText)

      expect(result).toEqual({ success: true })
      expect(mockWriteText).toHaveBeenCalledWith(specialText)
    })

    it('handles very long text', async () => {
      const mockWriteText = vi.fn().mockResolvedValue(undefined)
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: mockWriteText },
        configurable: true,
        writable: true,
      })
      const longText = 'a'.repeat(100000)

      const result: CopyToClipboardResult = await copyToClipboard(longText)

      expect(result).toEqual({ success: true })
      expect(mockWriteText).toHaveBeenCalledWith(longText)
    })
  })

  // ==========================================================================
  // Fallback Method Tests
  // ==========================================================================

  describe('Fallback Method (execCommand)', () => {
    beforeEach(() => {
      // Remove modern clipboard API to trigger fallback
      Object.defineProperty(navigator, 'clipboard', {
        value: undefined,
        configurable: true,
        writable: true,
      })
    })

    it('returns success when execCommand succeeds', async () => {
      const mockExecCommand = vi.fn().mockReturnValue(true)
      document.execCommand = mockExecCommand

      const result: CopyToClipboardResult =
        await copyToClipboard('fallback text')

      expect(result).toEqual({ success: true })
      expect(mockExecCommand).toHaveBeenCalledWith('copy')
    })

    it('returns error when execCommand returns false', async () => {
      const mockExecCommand = vi.fn().mockReturnValue(false)
      document.execCommand = mockExecCommand

      const result: CopyToClipboardResult =
        await copyToClipboard('fallback text')

      expect(result).toEqual({
        success: false,
        error: 'Failed to copy text using fallback method',
      })
    })

    it('returns error when execCommand throws an exception', async () => {
      const mockExecCommand = vi.fn().mockImplementation(() => {
        throw new Error('execCommand not supported')
      })
      document.execCommand = mockExecCommand

      const result: CopyToClipboardResult =
        await copyToClipboard('fallback text')

      expect(result).toEqual({
        success: false,
        error: 'Failed to copy text using fallback method',
      })
    })

    it('creates and removes textarea element during copy', async () => {
      const mockExecCommand = vi.fn().mockReturnValue(true)
      document.execCommand = mockExecCommand
      const appendChildSpy = vi.spyOn(document.body, 'appendChild')
      const removeChildSpy = vi.spyOn(document.body, 'removeChild')

      await copyToClipboard('test cleanup')

      expect(appendChildSpy).toHaveBeenCalledTimes(1)
      expect(removeChildSpy).toHaveBeenCalledTimes(1)
      // Verify textarea was appended then removed (no orphaned elements)
      const textareas = document.querySelectorAll('textarea')
      expect(textareas.length).toBe(0)
    })

    it('sets correct value on textarea', async () => {
      const mockExecCommand = vi.fn().mockReturnValue(true)
      document.execCommand = mockExecCommand
      let capturedValue = ''
      const originalAppendChild = document.body.appendChild.bind(document.body)
      vi.spyOn(document.body, 'appendChild').mockImplementation((node) => {
        if (node instanceof HTMLTextAreaElement) {
          capturedValue = node.value
        }
        return originalAppendChild(node)
      })

      await copyToClipboard('captured value')

      expect(capturedValue).toBe('captured value')
    })
  })

  // ==========================================================================
  // API Availability Detection Tests
  // ==========================================================================

  describe('API Availability Detection', () => {
    it('uses fallback when navigator.clipboard is null', async () => {
      Object.defineProperty(navigator, 'clipboard', {
        value: null,
        configurable: true,
        writable: true,
      })
      const mockExecCommand = vi.fn().mockReturnValue(true)
      document.execCommand = mockExecCommand

      const result: CopyToClipboardResult = await copyToClipboard('test')

      expect(result).toEqual({ success: true })
      expect(mockExecCommand).toHaveBeenCalledWith('copy')
    })

    it('uses fallback when writeText is not a function', async () => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: 'not a function' },
        configurable: true,
        writable: true,
      })
      const mockExecCommand = vi.fn().mockReturnValue(true)
      document.execCommand = mockExecCommand

      const result: CopyToClipboardResult = await copyToClipboard('test')

      expect(result).toEqual({ success: true })
      expect(mockExecCommand).toHaveBeenCalledWith('copy')
    })

    it('prefers modern API over fallback when available', async () => {
      const mockWriteText = vi.fn().mockResolvedValue(undefined)
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: mockWriteText },
        configurable: true,
        writable: true,
      })
      const mockExecCommand = vi.fn().mockReturnValue(true)
      document.execCommand = mockExecCommand

      await copyToClipboard('test')

      expect(mockWriteText).toHaveBeenCalled()
      expect(mockExecCommand).not.toHaveBeenCalled()
    })
  })
})
