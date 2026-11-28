import type { ReactNode, ReactElement } from 'react'
import { useState, useRef, useEffect, createContext, useContext } from 'react'

// ============================================================================
// Types
// ============================================================================

interface MenuContextValue {
  opened: boolean
  close: () => void
  toggle: () => void
}

interface MenuProps {
  children: ReactNode
  shadow?: string
  width?: number | string
  position?: string
  withArrow?: boolean
}

interface MenuTargetProps {
  children: ReactElement
}

interface MenuDropdownProps {
  children: ReactNode
}

interface MenuItemProps {
  icon?: ReactNode
  leftIcon?: ReactNode
  children: ReactNode
  onClick?: () => void
  color?: 'red' | 'blue' | 'gray'
}

interface MenuLabelProps {
  children: ReactNode
}

// ============================================================================
// Context
// ============================================================================

const MenuContext = createContext<MenuContextValue | undefined>(undefined)

const useMenuContext = (): MenuContextValue => {
  const context = useContext(MenuContext)
  if (!context) {
    throw new Error('Menu components must be used within Menu')
  }
  return context
}

// ============================================================================
// Components
// ============================================================================

/**
 * Menu - Custom dropdown menu component with TailwindCSS styling
 */
export const Menu = ({ children }: MenuProps): ReactElement => {
  const [opened, setOpened] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpened(false)
      }
    }

    if (opened) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [opened])

  const close = (): void => setOpened(false)
  const toggle = (): void => setOpened(!opened)

  return (
    <MenuContext.Provider value={{ opened, close, toggle }}>
      <div ref={menuRef} className='relative inline-block'>
        {children}
      </div>
    </MenuContext.Provider>
  )
}

/**
 * MenuTarget - Wrapper for the menu trigger element
 */
export const MenuTarget = ({ children }: MenuTargetProps): ReactElement => {
  const { toggle } = useMenuContext()

  return (
    <div onClick={toggle} className='cursor-pointer'>
      {children}
    </div>
  )
}

/**
 * MenuDropdown - Container for menu items
 */
export const MenuDropdown = ({
  children,
}: MenuDropdownProps): ReactElement | null => {
  const { opened } = useMenuContext()

  if (!opened) return null

  return (
    <div className='absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 z-50'>
      <div className='py-1' role='menu'>
        {children}
      </div>
    </div>
  )
}

/**
 * MenuItem - Individual menu item
 */
export const MenuItem = ({
  icon,
  leftIcon,
  children,
  onClick,
  color = 'gray',
}: MenuItemProps): ReactElement => {
  const { close } = useMenuContext()
  const displayIcon = leftIcon || icon

  const handleClick = (): void => {
    onClick?.()
    close()
  }

  const colorClasses = {
    red: 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20',
    blue: 'text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20',
    gray: 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700',
  }

  return (
    <button
      onClick={handleClick}
      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 transition-colors ${colorClasses[color]}`}
      role='menuitem'
    >
      {displayIcon && <span className='shrink-0'>{displayIcon}</span>}
      <span>{children}</span>
    </button>
  )
}

/**
 * MenuLabel - Label for menu sections
 */
export const MenuLabel = ({ children }: MenuLabelProps): ReactElement => {
  return (
    <div className='px-4 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
      {children}
    </div>
  )
}

/**
 * MenuDivider - Divider between menu items
 */
export const MenuDivider = (): ReactElement => {
  return <div className='my-1 border-t border-gray-200 dark:border-gray-700' />
}

// Attach sub-components to Menu
Menu.Target = MenuTarget
Menu.Dropdown = MenuDropdown
Menu.Item = MenuItem
Menu.Label = MenuLabel
Menu.Divider = MenuDivider
