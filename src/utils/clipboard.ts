// ============================================================================
// Type Definitions
// ============================================================================

/**
 * Result of a clipboard copy operation
 */
export interface CopyToClipboardResult {
  /** Whether the copy operation was successful */
  success: boolean
  /** Error message if the operation failed */
  error?: string
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Fallback method using the legacy execCommand API
 * Used when the modern Clipboard API is not available
 *
 * @param text - The text to copy to the clipboard
 * @returns Whether the copy operation was successful
 */
function fallbackCopyToClipboard(text: string): boolean {
  const textArea = document.createElement('textarea')
  textArea.value = text

  // Prevent scrolling to bottom of page on iOS
  textArea.style.position = 'fixed'
  textArea.style.top = '0'
  textArea.style.left = '0'
  textArea.style.width = '2em'
  textArea.style.height = '2em'
  textArea.style.padding = '0'
  textArea.style.border = 'none'
  textArea.style.outline = 'none'
  textArea.style.boxShadow = 'none'
  textArea.style.background = 'transparent'

  document.body.appendChild(textArea)
  textArea.focus()
  textArea.select()

  let success = false
  try {
    success = document.execCommand('copy')
  } catch {
    success = false
  }

  document.body.removeChild(textArea)
  return success
}

// ============================================================================
// Main Export
// ============================================================================

/**
 * Copy text to the system clipboard
 *
 * Uses the modern Clipboard API when available, with a fallback to
 * the legacy execCommand method for older browsers.
 *
 * @param text - The text to copy to the clipboard
 * @returns A promise that resolves to the result of the copy operation
 *
 * @example
 * ```typescript
 * // Basic usage
 * await copyToClipboard('Hello, World!')
 *
 * // With error handling
 * const result = await copyToClipboard('Some text')
 * if (!result.success) {
 *   console.error('Failed to copy:', result.error)
 * }
 * ```
 */
export async function copyToClipboard(
  text: string
): Promise<CopyToClipboardResult> {
  // Use modern Clipboard API if available
  if (
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text)
      return { success: true }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unknown clipboard error'
      return { success: false, error: errorMessage }
    }
  }

  // Fallback for older browsers
  const success = fallbackCopyToClipboard(text)
  if (success) {
    return { success: true }
  }

  return { success: false, error: 'Failed to copy text using fallback method' }
}
