import { forwardRef } from 'react'

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  /** Whether to show striped rows */
  striped?: boolean
  /** Whether to highlight row on hover */
  highlightOnHover?: boolean
  /** Table layout */
  layout?: 'auto' | 'fixed'
  /** Vertical spacing */
  verticalSpacing?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Horizontal spacing */
  horizontalSpacing?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  /** Font size */
  fontSize?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
}

// Spacing is applied to descendant cells so plain <th>/<td> children get it too.
// Class names must stay literal for Tailwind to generate them.
const verticalSpacingMap = {
  xs: '[&_td]:py-1 [&_th]:py-1',
  sm: '[&_td]:py-2 [&_th]:py-2',
  md: '[&_td]:py-3 [&_th]:py-3',
  lg: '[&_td]:py-4 [&_th]:py-4',
  xl: '[&_td]:py-6 [&_th]:py-6',
}

const horizontalSpacingMap = {
  xs: '[&_td]:px-2 [&_th]:px-2',
  sm: '[&_td]:px-3 [&_th]:px-3',
  md: '[&_td]:px-4 [&_th]:px-4',
  lg: '[&_td]:px-6 [&_th]:px-6',
  xl: '[&_td]:px-8 [&_th]:px-8',
}

const STRIPED_CLASSES =
  '[&_tbody_tr:nth-child(odd)]:bg-gray-50 dark:[&_tbody_tr:nth-child(odd)]:bg-gray-800/50'
const HOVER_CLASSES =
  '[&_tbody_tr:hover]:bg-gray-100 dark:[&_tbody_tr:hover]:bg-gray-700/50'

const fontSizeMap = {
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
}

export const Table = forwardRef<HTMLTableElement, TableProps>(
  (
    {
      striped = false,
      highlightOnHover = false,
      layout = 'auto',
      verticalSpacing = 'sm',
      horizontalSpacing = 'sm',
      fontSize = 'sm',
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div className='overflow-x-auto'>
        <table
          ref={ref}
          className={[
            'w-full border-collapse',
            layout === 'fixed' ? 'table-fixed' : 'table-auto',
            fontSizeMap[fontSize],
            verticalSpacingMap[verticalSpacing],
            horizontalSpacingMap[horizontalSpacing],
            striped ? STRIPED_CLASSES : '',
            highlightOnHover ? HOVER_CLASSES : '',
            className,
          ].join(' ')}
          {...props}
        >
          {children}
        </table>
      </div>
    )
  }
)

Table.displayName = 'Table'

// Table sub-components
export const Thead = forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className = '', children, ...props }, ref) => (
  <thead
    ref={ref}
    className={`border-b border-gray-200 dark:border-gray-700 ${className}`}
    {...props}
  >
    {children}
  </thead>
))
Thead.displayName = 'Table.Thead'

export const Tbody = forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className = '', children, ...props }, ref) => (
  <tbody ref={ref} className={className} {...props}>
    {children}
  </tbody>
))
Tbody.displayName = 'Table.Tbody'

export const Tr = forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className = '', children, ...props }, ref) => (
  <tr
    ref={ref}
    className={`border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 ${className}`}
    {...props}
  >
    {children}
  </tr>
))
Tr.displayName = 'Table.Tr'

export const Th = forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className = '', children, ...props }, ref) => (
  <th
    ref={ref}
    className={`px-4 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider ${className}`}
    {...props}
  >
    {children}
  </th>
))
Th.displayName = 'Table.Th'

export const Td = forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className = '', children, ...props }, ref) => (
  <td
    ref={ref}
    className={`px-4 py-3 text-gray-900 dark:text-gray-100 ${className}`}
    {...props}
  >
    {children}
  </td>
))
Td.displayName = 'Table.Td'

// Attach sub-components to Table
Object.assign(Table, {
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
})
