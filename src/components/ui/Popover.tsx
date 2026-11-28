import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  forwardRef,
} from 'react'
import { createPortal } from 'react-dom'

interface PopoverContextValue {
  opened: boolean
  onClose: () => void
  onToggle: () => void
  targetRef: React.RefObject<HTMLElement | null>
}

const PopoverContext = createContext<PopoverContextValue | undefined>(undefined)

export interface PopoverProps {
  /** Whether popover is opened */
  opened?: boolean
  /** Callback when popover state changes */
  onChange?: (opened: boolean) => void
  /** Popover position */
  position?: 'top' | 'bottom' | 'left' | 'right'
  /** Whether to show arrow */
  withArrow?: boolean
  /** Children */
  children: React.ReactNode
}

const PopoverRoot = ({
  opened: controlledOpened,
  onChange,
  children,
}: PopoverProps) => {
  const [uncontrolledOpened, setUncontrolledOpened] = useState(false)
  const targetRef = useRef<HTMLElement>(null)

  const opened =
    controlledOpened !== undefined ? controlledOpened : uncontrolledOpened

  const onClose = () => {
    if (onChange) {
      onChange(false)
    } else {
      setUncontrolledOpened(false)
    }
  }

  const onToggle = () => {
    if (onChange) {
      onChange(!opened)
    } else {
      setUncontrolledOpened(!opened)
    }
  }

  return (
    <PopoverContext.Provider value={{ opened, onClose, onToggle, targetRef }}>
      <div className='relative inline-block'>{children}</div>
    </PopoverContext.Provider>
  )
}

export interface PopoverTargetProps {
  children: React.ReactElement
}

export const PopoverTarget = ({ children }: PopoverTargetProps) => {
  const context = useContext(PopoverContext)
  if (!context) throw new Error('Popover.Target must be used within Popover')

  return (
    <div
      ref={context.targetRef as React.RefObject<HTMLDivElement>}
      onClick={context.onToggle}
      className='inline-block cursor-pointer'
    >
      {children}
    </div>
  )
}

export interface PopoverDropdownProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export const PopoverDropdown = forwardRef<HTMLDivElement, PopoverDropdownProps>(
  ({ className = '', children, ...props }, ref) => {
    const context = useContext(PopoverContext)
    if (!context)
      throw new Error('Popover.Dropdown must be used within Popover')

    const [position, setPosition] = useState({ top: 0, left: 0 })
    const dropdownRef = useRef<HTMLDivElement | null>(null)

    // Keep our internal ref and forward the node to the caller's ref too
    const setRefs = (node: HTMLDivElement | null): void => {
      dropdownRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    }

    useEffect(() => {
      if (context.opened && context.targetRef.current && dropdownRef.current) {
        const targetRect = context.targetRef.current.getBoundingClientRect()
        const dropdownRect = dropdownRef.current.getBoundingClientRect()

        setPosition({
          top: targetRect.bottom + window.scrollY + 8,
          left:
            targetRect.left +
            window.scrollX +
            targetRect.width / 2 -
            dropdownRect.width / 2,
        })
      }
    }, [context.opened, context.targetRef])

    const { opened, targetRef, onClose } = context
    useEffect(() => {
      if (!opened) return

      const handleClickOutside = (event: MouseEvent) => {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node) &&
          targetRef.current &&
          !targetRef.current.contains(event.target as Node)
        ) {
          onClose()
        }
      }

      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [opened, targetRef, onClose])

    if (!context.opened) return null

    return createPortal(
      <div
        ref={setRefs}
        className={`fixed z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg p-3 ${className}`}
        style={{ top: position.top, left: position.left }}
        {...props}
      >
        {children}
      </div>,
      document.body
    )
  }
)

PopoverDropdown.displayName = 'Popover.Dropdown'

// Attach sub-components
export const Popover = Object.assign(PopoverRoot, {
  Target: PopoverTarget,
  Dropdown: PopoverDropdown,
})
