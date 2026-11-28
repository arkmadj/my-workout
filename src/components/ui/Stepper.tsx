import React, {
  createContext,
  useContext,
  forwardRef,
  Children,
  cloneElement,
  isValidElement,
} from 'react'
import { IconCheck } from '@tabler/icons-react'
import useWindowSize from '@/hooks/useWindowSize'

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

interface StepperContextValue {
  active: number
  orientation: 'horizontal' | 'vertical'
  iconSize: number
  onStepClick?: (stepIndex: number) => void
}

/** Mantine breakpoints in px (xs=36em, sm=48em, md=62em, lg=75em, xl=88em) */
const BREAKPOINT_PX: Record<Size, number> = {
  xs: 576,
  sm: 768,
  md: 992,
  lg: 1200,
  xl: 1408,
}

/** Space between the step indicators and the active step's content */
const CONTENT_PADDING_CLASSES: Record<Size, string> = {
  xs: 'mt-2.5',
  sm: 'mt-3',
  md: 'mt-4',
  lg: 'mt-5',
  xl: 'mt-8',
}

type ElementWithChildren = React.ReactElement<{ children?: React.ReactNode }>

const StepperContext = createContext<StepperContextValue | undefined>(undefined)

export interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current active step (0-based) */
  active: number
  /** Callback when step is clicked */
  onStepClick?: (stepIndex: number) => void
  /** Stepper orientation */
  orientation?: 'horizontal' | 'vertical'
  /** Step icon diameter in px */
  iconSize?: number
  /** Space between the step indicators and the step content */
  contentPadding?: Size
  /** Below this viewport width the stepper switches to vertical */
  breakpoint?: Size
}

const StepperBase = forwardRef<HTMLDivElement, StepperProps>(
  (
    {
      active,
      onStepClick,
      orientation = 'horizontal',
      iconSize = 34,
      contentPadding = 'xl',
      breakpoint,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const { width } = useWindowSize()
    const effectiveOrientation =
      breakpoint && width !== undefined && width < BREAKPOINT_PX[breakpoint]
        ? 'vertical'
        : orientation

    // Count total steps and collect step indicators
    const steps: React.ReactElement[] = []
    let totalSteps = 0
    let completedElement: ElementWithChildren | null = null
    let activeStepContent: React.ReactNode = null

    Children.forEach(children, (child) => {
      if (isValidElement(child)) {
        if (child.type === StepperStep) {
          const stepIndex = totalSteps
          const stepWithIndex = cloneElement(
            child as React.ReactElement<StepperStepProps>,
            {
              stepIndex,
              key: stepIndex,
            }
          )
          steps.push(stepWithIndex)

          // Get content for active step
          if (stepIndex === active) {
            activeStepContent = (child as ElementWithChildren).props.children
          }

          totalSteps++
        } else if (child.type === StepperCompleted) {
          completedElement = child as ElementWithChildren
        }
      }
    })

    // If active >= totalSteps, show completed content
    if (active >= totalSteps && completedElement) {
      activeStepContent = (completedElement as ElementWithChildren).props
        .children
    }

    return (
      <StepperContext.Provider
        value={{
          active,
          orientation: effectiveOrientation,
          iconSize,
          onStepClick,
        }}
      >
        <div ref={ref} className={className} {...props}>
          {/* Step indicators */}
          <div
            className={`flex ${effectiveOrientation === 'horizontal' ? 'flex-row items-center' : 'flex-col'}`}
          >
            {steps.map((step, index) => (
              <React.Fragment key={index}>
                {step}
                {/* Separator between steps */}
                {index < steps.length - 1 &&
                  effectiveOrientation === 'horizontal' && (
                    <div
                      className={`flex-1 h-0.5 mx-4 transition-colors ${
                        index < active
                          ? 'bg-[#228be6] dark:bg-[#228be6]'
                          : 'bg-[#dee2e6] dark:bg-[#373a40]'
                      }`}
                    />
                  )}
                {index < steps.length - 1 &&
                  effectiveOrientation === 'vertical' && (
                    <div
                      className={`w-0.5 h-8 ml-4.25 transition-colors ${
                        index < active
                          ? 'bg-[#228be6] dark:bg-[#228be6]'
                          : 'bg-[#dee2e6] dark:bg-[#373a40]'
                      }`}
                    />
                  )}
              </React.Fragment>
            ))}
          </div>

          {/* Active step content */}
          {activeStepContent && (
            <div className={CONTENT_PADDING_CLASSES[contentPadding]}>
              {activeStepContent}
            </div>
          )}
        </div>
      </StepperContext.Provider>
    )
  }
)

StepperBase.displayName = 'Stepper'

export interface StepperStepProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'onClick'
> {
  /** Step label */
  label?: string
  /** Step description */
  description?: string
  /** Step icon */
  icon?: React.ReactNode
  /** Whether step is completed */
  completedIcon?: React.ReactNode
  /** Step index (auto-assigned) */
  stepIndex?: number
}

export const StepperStep = forwardRef<HTMLButtonElement, StepperStepProps>(
  (
    {
      label,
      description,
      icon,
      completedIcon,
      stepIndex = 0,
      className = '',
      // Step content is rendered by the Stepper root, not inside the step button
      children: _children,
      ...props
    },
    ref
  ) => {
    const context = useContext(StepperContext)
    if (!context) throw new Error('Stepper.Step must be used within Stepper')

    const isActive = stepIndex === context.active
    const isCompleted = stepIndex < context.active
    const isClickable = context.onStepClick !== undefined

    const handleClick = () => {
      if (context.onStepClick) {
        context.onStepClick(stepIndex)
      }
    }

    const isHorizontal = context.orientation === 'horizontal'

    return (
      <button
        ref={ref}
        type='button'
        className={`flex ${isHorizontal ? 'flex-col items-center' : 'flex-row items-start'} ${
          isClickable ? 'cursor-pointer' : 'cursor-default'
        } bg-transparent border-0 p-0 ${className}`}
        onClick={handleClick}
        disabled={!isClickable}
        {...props}
      >
        <div
          className={`flex ${isHorizontal ? 'flex-col' : 'flex-row'} items-center`}
        >
          {/* Step icon */}
          <div
            style={{ width: context.iconSize, height: context.iconSize }}
            className={`flex items-center justify-center rounded-full border-2 transition-colors ${
              isCompleted || isActive
                ? 'bg-[#228be6] border-[#228be6] text-white'
                : 'bg-white dark:bg-[#25262b] border-[#dee2e6] dark:border-[#373a40] text-[#868e96] dark:text-[#909296]'
            }`}
          >
            {isCompleted
              ? completedIcon || <IconCheck size={18} />
              : icon || (
                  <span className='text-sm font-semibold'>{stepIndex + 1}</span>
                )}
          </div>
        </div>

        {/* Label and description */}
        {(label || description) && (
          <div
            className={`${isHorizontal ? 'mt-3 text-center' : 'ml-4 text-left'}`}
          >
            {label && (
              <div
                className={`font-medium text-sm leading-none ${
                  isActive
                    ? 'text-[#228be6] dark:text-[#74c0fc]'
                    : 'text-black dark:text-white'
                }`}
              >
                {label}
              </div>
            )}
            {description && (
              <div className='text-xs text-[#868e96] dark:text-[#909296] mt-1.75 leading-none'>
                {description}
              </div>
            )}
          </div>
        )}
      </button>
    )
  }
)

StepperStep.displayName = 'Stepper.Step'

export interface StepperCompletedProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export const StepperCompleted = forwardRef<
  HTMLDivElement,
  StepperCompletedProps
>(({ className = '', children, ...props }, ref) => {
  return (
    <div ref={ref} className={`mt-4 ${className}`} {...props}>
      {children}
    </div>
  )
})

StepperCompleted.displayName = 'Stepper.Completed'

// Define the compound component type
type StepperComponent = typeof StepperBase & {
  Step: typeof StepperStep
  Completed: typeof StepperCompleted
}

// Attach sub-components
const Stepper = StepperBase as StepperComponent
Stepper.Step = StepperStep
Stepper.Completed = StepperCompleted

export { Stepper }
export default Stepper
