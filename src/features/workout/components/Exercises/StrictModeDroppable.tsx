import { useEffect, useState, type ReactElement } from 'react'
import { Droppable, type DroppableProps } from 'react-beautiful-dnd'

/**
 * StrictModeDroppable is a wrapper around react-beautiful-dnd's Droppable component
 * that fixes compatibility issues with React 18's StrictMode.
 *
 * React 18's StrictMode double-renders components during development, which causes
 * react-beautiful-dnd's Droppable to fail because it relies on refs being set up
 * in a single render cycle. This wrapper delays rendering until after the component
 * has mounted, ensuring the droppable area works correctly.
 *
 * @see https://github.com/atlassian/react-beautiful-dnd/issues/2399
 */
const StrictModeDroppable = ({
  children,
  ...props
}: DroppableProps): ReactElement => {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    // Use requestAnimationFrame to ensure we're past the initial render
    const animation = requestAnimationFrame(() => setEnabled(true))

    return () => {
      cancelAnimationFrame(animation)
      setEnabled(false)
    }
  }, [])

  if (!enabled) {
    // Return an empty div to prevent layout shift while waiting for mount
    return <div />
  }

  return <Droppable {...props}>{children}</Droppable>
}

export default StrictModeDroppable
