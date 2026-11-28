import { createContext, useContext, useState, forwardRef } from 'react'
import { IconChevronDown } from '@tabler/icons-react'

/** Extra classes for the accordion's inner parts */
export interface AccordionClassNames {
  item?: string
  control?: string
  /** Applied to each Accordion.Panel */
  content?: string
}

interface AccordionContextValue {
  value: string | string[] | null
  onChange: (value: string) => void
  multiple: boolean
  classNames: AccordionClassNames
}

const AccordionContext = createContext<AccordionContextValue | undefined>(
  undefined
)

/** Lets Control/Panel know which Item they belong to without repeating `value` */
const AccordionItemContext = createContext<string | undefined>(undefined)

const isItemOpen = (
  context: AccordionContextValue,
  value: string | undefined
): boolean => {
  if (value === undefined) return false
  return context.multiple
    ? Array.isArray(context.value) && context.value.includes(value)
    : context.value === value
}

export interface AccordionProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  /** Extra classes for items, controls and panels */
  classNames?: AccordionClassNames
  /** Currently opened items */
  value?: string | string[] | null
  /** Callback when value changes */
  onChange?: (value: string | string[]) => void
  /** Allow multiple items to be open */
  multiple?: boolean
  /** Default opened items */
  defaultValue?: string | string[]
}

const AccordionRoot = forwardRef<HTMLDivElement, AccordionProps>(
  (
    {
      value: controlledValue,
      onChange,
      multiple = false,
      defaultValue,
      classNames = {},
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = useState<
      string | string[] | null
    >(defaultValue || (multiple ? [] : null))

    const value =
      controlledValue !== undefined ? controlledValue : uncontrolledValue

    const handleChange = (itemValue: string) => {
      if (multiple) {
        const currentValue = Array.isArray(value) ? value : []
        const newValue = currentValue.includes(itemValue)
          ? currentValue.filter((v) => v !== itemValue)
          : [...currentValue, itemValue]

        if (onChange) {
          onChange(newValue)
        } else {
          setUncontrolledValue(newValue)
        }
      } else {
        const newValue = value === itemValue ? null : itemValue
        if (onChange) {
          onChange(newValue as string)
        } else {
          setUncontrolledValue(newValue)
        }
      }
    }

    return (
      <AccordionContext.Provider
        value={{
          value: value as string | string[] | null,
          onChange: handleChange,
          multiple,
          classNames,
        }}
      >
        <div ref={ref} className={`space-y-2 ${className}`} {...props}>
          {children}
        </div>
      </AccordionContext.Provider>
    )
  }
)

AccordionRoot.displayName = 'Accordion'

export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Unique value for this item */
  value: string
}

export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ value, className = '', children, ...props }, ref) => {
    const context = useContext(AccordionContext)
    if (!context)
      throw new Error('Accordion.Item must be used within Accordion')

    return (
      <AccordionItemContext.Provider value={value}>
        <div
          ref={ref}
          data-state={isItemOpen(context, value) ? 'open' : 'closed'}
          className={`border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden ${context.classNames.item ?? ''} ${className}`}
          {...props}
        >
          {children}
        </div>
      </AccordionItemContext.Provider>
    )
  }
)

AccordionItem.displayName = 'Accordion.Item'

export interface AccordionControlProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Value of the parent item */
  value?: string
}

export const AccordionControl = forwardRef<
  HTMLButtonElement,
  AccordionControlProps
>(({ value: valueProp, className = '', children, ...props }, ref) => {
  const context = useContext(AccordionContext)
  const itemValue = useContext(AccordionItemContext)
  if (!context)
    throw new Error('Accordion.Control must be used within Accordion')

  const value = valueProp ?? itemValue
  const isOpen = isItemOpen(context, value)

  return (
    <button
      ref={ref}
      type='button'
      aria-expanded={isOpen}
      className={`w-full flex items-center justify-between px-4 py-3 text-left bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${context.classNames.control ?? ''} ${className}`}
      onClick={() => value !== undefined && context.onChange(value)}
      {...props}
    >
      <span className='font-medium text-gray-900 dark:text-gray-100'>
        {children}
      </span>
      <IconChevronDown
        size={20}
        className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
      />
    </button>
  )
})

AccordionControl.displayName = 'Accordion.Control'

export interface AccordionPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Value of the parent item */
  value?: string
}

export const AccordionPanel = forwardRef<HTMLDivElement, AccordionPanelProps>(
  ({ value: valueProp, className = '', children, ...props }, ref) => {
    const context = useContext(AccordionContext)
    const itemValue = useContext(AccordionItemContext)
    if (!context)
      throw new Error('Accordion.Panel must be used within Accordion')

    const isOpen = isItemOpen(context, valueProp ?? itemValue)

    if (!isOpen) return null

    return (
      <div
        ref={ref}
        className={`px-4 py-3 ${context.classNames.content ?? ''} ${className}`}
        {...props}
      >
        {children}
      </div>
    )
  }
)

AccordionPanel.displayName = 'Accordion.Panel'

// Attach sub-components
export const Accordion = Object.assign(AccordionRoot, {
  Item: AccordionItem,
  Control: AccordionControl,
  Panel: AccordionPanel,
})
