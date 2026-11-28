import {
  createContext,
  useContext,
  useEffect,
  type ReactNode,
  type ReactElement,
} from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'

// ============================================================================
// Types
// ============================================================================

export type ColorScheme = 'light' | 'dark'

interface ThemeContextValue {
  colorScheme: ColorScheme
  toggleColorScheme: () => void
}

interface ThemeProviderProps {
  children: ReactNode
}

// ============================================================================
// Context
// ============================================================================

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

// ============================================================================
// Provider Component
// ============================================================================

/**
 * ThemeProvider - Provides theme context (dark/light mode) to the application
 *
 * Manages color scheme state and persists it to localStorage.
 * Applies the appropriate class to the document element for Tailwind dark mode.
 */
export const ThemeProvider = ({
  children,
}: ThemeProviderProps): ReactElement => {
  const [{ data: colorScheme }, setColorScheme] = useLocalStorage<ColorScheme>(
    'colorScheme',
    'light'
  )

  const toggleColorScheme = (): void => {
    setColorScheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }

  // Apply dark mode class to document element for Tailwind
  useEffect(() => {
    if (colorScheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [colorScheme])

  return (
    <ThemeContext.Provider
      value={{ colorScheme: colorScheme || 'light', toggleColorScheme }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

// ============================================================================
// Hook
// ============================================================================

/**
 * useTheme - Hook to access theme context
 *
 * @returns Theme context value with colorScheme and toggleColorScheme
 * @throws Error if used outside of ThemeProvider
 */
export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
