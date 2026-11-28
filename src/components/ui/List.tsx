import type {
  ReactNode,
  HTMLAttributes,
  LiHTMLAttributes,
  ReactElement,
} from 'react'

// ============================================================================
// Types
// ============================================================================

export interface ListProps extends HTMLAttributes<
  HTMLUListElement | HTMLOListElement
> {
  /** List content */
  children: ReactNode
  /** List type */
  type?: 'unordered' | 'ordered'
  /** List size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Spacing between items */
  spacing?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Center items */
  center?: boolean
  /** Icon for list items */
  icon?: ReactNode
  /** With padding */
  withPadding?: boolean
}

export interface ListItemProps extends LiHTMLAttributes<HTMLLIElement> {
  /** List item content */
  children: ReactNode
  /** Custom icon for this item */
  icon?: ReactNode
}

// ============================================================================
// Components
// ============================================================================

/**
 * List - Custom list component with TailwindCSS styling
 */
export const List = ({
  children,
  type = 'unordered',
  size = 'md',
  spacing = 'xs',
  center = false,
  icon,
  withPadding = false,
  className = '',
  ...props
}: ListProps): ReactElement => {
  const Component = type === 'ordered' ? 'ol' : 'ul'

  // Size classes
  const sizeClasses = {
    xs: 'text-xs',
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
  }

  // Spacing classes
  const spacingClasses = {
    xs: 'space-y-1',
    sm: 'space-y-2',
    md: 'space-y-3',
    lg: 'space-y-4',
    xl: 'space-y-6',
  }

  const listStyleClasses =
    type === 'ordered' ? 'list-decimal' : icon ? 'list-none' : 'list-disc'
  const paddingClasses = withPadding ? 'pl-6' : ''
  const centerClasses = center ? 'flex flex-col items-center' : ''

  const classes = [
    sizeClasses[size],
    spacingClasses[spacing],
    listStyleClasses,
    paddingClasses,
    centerClasses,
    className,
  ].join(' ')

  return (
    <Component className={classes} {...props}>
      {children}
    </Component>
  )
}

/**
 * ListItem - List item component
 */
export const ListItem = ({
  children,
  icon,
  className = '',
  ...props
}: ListItemProps): ReactElement => {
  if (icon) {
    return (
      <li className={`flex items-start gap-2 ${className}`} {...props}>
        <span className='flex-shrink-0 mt-0.5'>{icon}</span>
        <span>{children}</span>
      </li>
    )
  }

  return (
    <li className={className} {...props}>
      {children}
    </li>
  )
}

// Attach ListItem to List
List.Item = ListItem
