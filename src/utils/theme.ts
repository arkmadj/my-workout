/**
 * Custom theme utilities to replace Mantine theme
 * Provides color palettes, radius values, and helper functions
 */

// ============================================================================
// Color Palettes
// ============================================================================

export const colors = {
  blue: [
    '#e7f5ff', // 0
    '#d0ebff', // 1
    '#a5d8ff', // 2
    '#74c0fc', // 3
    '#4dabf7', // 4
    '#339af0', // 5
    '#228be6', // 6
    '#1c7ed6', // 7
    '#1971c2', // 8
    '#1864ab', // 9
  ],
  orange: [
    '#fff4e6', // 0
    '#ffe8cc', // 1
    '#ffd8a8', // 2
    '#ffc078', // 3
    '#ffa94d', // 4
    '#ff922b', // 5
    '#fd7e14', // 6
    '#f76707', // 7
    '#e8590c', // 8
    '#d9480f', // 9
  ],
  yellow: [
    '#fff9db', // 0
    '#fff3bf', // 1
    '#ffec99', // 2
    '#ffe066', // 3
    '#ffd43b', // 4
    '#fcc419', // 5
    '#fab005', // 6
    '#f59f00', // 7
    '#f08c00', // 8
    '#e67700', // 9
  ],
  gray: [
    '#f8f9fa', // 0
    '#f1f3f5', // 1
    '#e9ecef', // 2
    '#dee2e6', // 3
    '#ced4da', // 4
    '#adb5bd', // 5
    '#868e96', // 6
    '#495057', // 7
    '#343a40', // 8
    '#212529', // 9
  ],
  dark: [
    '#C1C2C5', // 0
    '#A6A7AB', // 1
    '#909296', // 2
    '#5c5f66', // 3
    '#373A40', // 4
    '#2C2E33', // 5
    '#25262b', // 6
    '#1A1B1E', // 7
    '#141517', // 8
    '#101113', // 9
  ],
  red: [
    '#fff5f5', // 0
    '#ffe3e3', // 1
    '#ffc9c9', // 2
    '#ffa8a8', // 3
    '#ff8787', // 4
    '#ff6b6b', // 5
    '#fa5252', // 6
    '#f03e3e', // 7
    '#e03131', // 8
    '#c92a2a', // 9
  ],
}

// ============================================================================
// Border Radius Values
// ============================================================================

export const radius = {
  xs: '0.125rem', // 2px
  sm: '0.25rem', // 4px
  md: '0.5rem', // 8px
  lg: '1rem', // 16px
  xl: '2rem', // 32px
}

// ============================================================================
// Spacing Values
// ============================================================================

export const spacing = {
  xs: '0.625rem', // 10px
  sm: '0.75rem', // 12px
  md: '1rem', // 16px
  lg: '1.25rem', // 20px
  xl: '2rem', // 32px
}

// ============================================================================
// Breakpoints
// ============================================================================

export const breakpoints = {
  xs: '36em', // 576px
  sm: '48em', // 768px
  md: '62em', // 992px
  lg: '75em', // 1200px
  xl: '88em', // 1408px
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Convert hex color to rgba with opacity
 * @param color - Hex color string (e.g., '#ffffff' or 'rgb(255, 255, 255)')
 * @param alpha - Opacity value between 0 and 1
 * @returns rgba color string
 */
export const rgba = (color: string, alpha: number): string => {
  // Handle hex colors
  if (color.startsWith('#')) {
    const hex = color.replace('#', '')
    const r = parseInt(hex.substring(0, 2), 16)
    const g = parseInt(hex.substring(2, 4), 16)
    const b = parseInt(hex.substring(4, 6), 16)
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }

  // Handle rgb/rgba colors
  if (color.startsWith('rgb')) {
    const match = color.match(/\d+/g)
    if (match && match.length >= 3) {
      return `rgba(${match[0]}, ${match[1]}, ${match[2]}, ${alpha})`
    }
  }

  // Fallback: return color as-is with opacity
  return color
}

// ============================================================================
// Theme Object
// ============================================================================

/**
 * Custom theme object that replaces Mantine's theme
 * Provides colors, radius values, spacing, breakpoints, and helper functions
 */
export const theme = {
  colors,
  radius,
  spacing,
  breakpoints,
  fn: {
    rgba,
  },
}

export type Theme = typeof theme
