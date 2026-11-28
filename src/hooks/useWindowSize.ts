import { useEffect, useState } from 'react'

export interface WindowSize {
  /** Viewport width in px (undefined until measured on mount) */
  width: number | undefined
  /** Viewport height in px (undefined until measured on mount) */
  height: number | undefined
}

/**
 * Tracks the browser viewport size, updating on resize.
 * Starts as undefined so the first render doesn't depend on the window.
 */
const useWindowSize = (): WindowSize => {
  const [windowSize, setWindowSize] = useState<WindowSize>({
    width: undefined,
    height: undefined,
  })

  useEffect(() => {
    const handleResize = (): void => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight })
    }

    window.addEventListener('resize', handleResize)
    handleResize()

    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return windowSize
}

export default useWindowSize
