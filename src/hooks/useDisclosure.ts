import { useState, useCallback } from 'react'

// ============================================================================
// Types
// ============================================================================

type UseDisclosureReturn = [
  boolean,
  {
    open: () => void
    close: () => void
    toggle: () => void
  },
]

// ============================================================================
// Hook
// ============================================================================

/**
 * useDisclosure - Hook for managing boolean state (replaces Mantine's useDisclosure)
 *
 * @param initialState - Initial state value (default: false)
 * @returns Tuple of [state, handlers]
 */
export const useDisclosure = (initialState = false): UseDisclosureReturn => {
  const [opened, setOpened] = useState(initialState)

  const open = useCallback(() => setOpened(true), [])
  const close = useCallback(() => setOpened(false), [])
  const toggle = useCallback(() => setOpened((prev) => !prev), [])

  return [opened, { open, close, toggle }]
}
