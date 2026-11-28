import React from 'react'
import { useTheme } from '@/contexts/ThemeContext'
import { Flex, Tooltip, Text } from '@/components/ui'
import useWindowSize, { type WindowSize } from '@/hooks/useWindowSize'
import type { Workout, WorkoutExercise } from '@/types/workout.types'

// ============================================================================
// Types
// ============================================================================

/** Calendar display variant */
type CalendarVariant = 'small' | 'full'

/** Props for the Calendar component */
interface CalendarProps {
  /** Array of workout objects to display in the calendar */
  workouts?: Workout[]
  /** Calendar display variant: 'small' for header, 'full' for profile page */
  variant?: CalendarVariant
}

/** Props for the MonthHeadersRow component */
interface MonthHeadersRowProps {
  /** Number of columns to render */
  columns: number
}

/** Props for the CalendarCell component */
interface CalendarCellProps {
  /** Date for this cell */
  date: Date
  /** Whether the workout was completed on this date */
  checked: boolean
  /** Workout count for this date */
  workoutCount: number
  /** Calendar variant for key generation */
  variant: CalendarVariant
  /** Column index for key generation */
  columnIndex: number
  /** Row index for key generation */
  rowIndex: number
  /** Whether dark mode is active */
  isDark: boolean
}

// ============================================================================
// Constants
// ============================================================================

/** Day labels for the full calendar variant */
const DAY_LABELS: readonly string[] = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

/** Cell size in pixels */
const CELL_SIZE = 14

/** Gap between cells in pixels */
const CELL_GAP = 3

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Gets the cell background color based on workout status
 */
const getCellBackground = (
  checked: boolean,
  isFuture: boolean,
  isDark: boolean
): string => {
  if (isFuture) return 'transparent'
  if (checked) {
    return isDark
      ? 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)'
      : 'linear-gradient(135deg, #4ade80 0%, #22c55e 100%)'
  }
  // Empty day - subtle background
  return isDark ? '#2d333b' : '#ebedf0'
}

/**
 * Gets the cell border styles
 */
const getCellBorder = (isToday: boolean, isDark: boolean): string => {
  if (isToday) {
    return isDark ? '2px solid #60a5fa' : '2px solid #3b82f6'
  }
  return 'none'
}

/**
 * Checks if a workout has all exercises completed
 */
const isWorkoutCompleted = (workout: Workout): boolean =>
  workout.exercises.every((e: WorkoutExercise) => e.completed)

/**
 * Filters workouts for a specific date
 */
const getWorkoutsForDate = (workouts: Workout[], date: Date): Workout[] =>
  workouts.filter(
    (w: Workout) =>
      w.created_at.slice(0, 10) === date.toISOString().slice(0, 10)
  )

/**
 * Calculates the date for a calendar cell
 */
const calculateCellDate = (
  variant: CalendarVariant,
  columnIndex: number,
  rowIndex: number
): Date => {
  const date = new Date()
  if (variant !== 'small') {
    // Make it next Sunday
    date.setDate(date.getDate() + ((7 + (7 - date.getDay())) % 7))
  }
  // small: a single row of consecutive days; full: one column per week
  const days = variant === 'small' ? columnIndex : 7 * columnIndex + rowIndex
  date.setDate(date.getDate() - days)
  return date
}

/**
 * Formats the tooltip label with date and workout info
 */
const formatTooltipLabel = (
  date: Date,
  workoutCount: number,
  checked: boolean
): string => {
  const dateStr = date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  if (checked) {
    return `${dateStr} • ✓ Completed${workoutCount > 1 ? ` (${workoutCount} workouts)` : ''}`
  }
  return dateStr
}

// ============================================================================
// Sub-Components
// ============================================================================

/**
 * Renders the day labels column for full calendar variant
 */
const DayLabelsColumn: React.FC = () => (
  <Flex direction='column' gap={CELL_GAP} mr='xs' justify='center'>
    {DAY_LABELS.map((day: string) => (
      <Text
        key={day}
        c='dimmed'
        className='text-[10px] font-medium leading-none select-none'
        style={{ height: CELL_SIZE, lineHeight: `${CELL_SIZE}px` }}
      >
        {day}
      </Text>
    ))}
  </Flex>
)

/**
 * Renders the month headers row for full calendar variant
 */
const MonthHeadersRow: React.FC<MonthHeadersRowProps> = ({ columns }) => (
  <Flex justify='center' mb={4} ml={28}>
    {[...Array(columns)]
      .map((_, i: number) => {
        const date = new Date()
        date.setDate(date.getDate() + ((7 + (7 - date.getDay())) % 7))
        const days = 7 * i
        date.setDate(date.getDate() - days)
        const month = date.toLocaleString('en-US', { month: 'short' })
        date.setDate(date.getDate() - 7)

        return (
          <Text
            key={`month-${i}`}
            c='dimmed'
            className='text-[10px] font-medium select-none'
            style={{ width: CELL_SIZE + CELL_GAP, textAlign: 'left' }}
          >
            {date.getDate() <= 7 ? month : ''}
          </Text>
        )
      })
      .reverse()}
  </Flex>
)

/**
 * Renders a single calendar cell with GitHub-style contribution styling
 */
const CalendarCell: React.FC<CalendarCellProps> = ({
  date,
  checked,
  workoutCount,
  variant,
  columnIndex,
  rowIndex,
  isDark,
}) => {
  const isToday = new Date().toDateString() === date.toDateString()
  const isFuture = new Date() < date

  // Cell styling
  const cellStyle: React.CSSProperties = {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 3,
    background: getCellBackground(checked, isFuture, isDark),
    border: getCellBorder(isToday, isDark),
    opacity: isFuture ? 0 : 1,
    cursor: isFuture ? 'default' : 'pointer',
    transition: 'all 0.15s ease-in-out',
    boxShadow:
      checked && !isFuture
        ? isDark
          ? '0 0 4px rgba(34, 197, 94, 0.4)'
          : '0 0 4px rgba(34, 197, 94, 0.3)'
        : 'none',
  }

  return (
    <Tooltip
      label={formatTooltipLabel(date, workoutCount, checked)}
      key={`calendar-${variant}-${rowIndex}-${columnIndex}`}
      withArrow
      position='top'
      disabled={isFuture}
    >
      <div
        style={cellStyle}
        className='hover:scale-110 hover:brightness-110'
        aria-label={`${date.toDateString()}${checked ? ' - workout completed' : ''}`}
        aria-hidden={isFuture || undefined}
        role='gridcell'
      />
    </Tooltip>
  )
}

// ============================================================================
// Main Component
// ============================================================================

/**
 * Calendar component displaying workout history as a grid of contribution-style cells
 *
 * Features:
 * - GitHub-style contribution grid visualization
 * - Smooth hover effects and transitions
 * - Dark/light mode support
 * - Informative tooltips with workout details
 * - Responsive column count based on screen width
 */
const Calendar: React.FC<CalendarProps> = ({
  workouts = [],
  variant = 'small',
}) => {
  const size: WindowSize = useWindowSize()
  const { colorScheme } = useTheme()
  const isDark = colorScheme === 'dark'

  const rows = variant === 'small' ? 1 : 7
  const columns = variant === 'small' ? 6 : (size.width ?? 0) >= 520 ? 20 : 10

  // Container styles
  const containerClasses =
    variant === 'full'
      ? `p-4 rounded-lg ${isDark ? 'bg-[#161b22]/50' : 'bg-gray-50/80'}`
      : ''

  return (
    <div className={containerClasses}>
      {variant !== 'small' && <MonthHeadersRow columns={columns} />}
      <Flex justify='center' align='start'>
        {variant !== 'small' && <DayLabelsColumn />}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${columns}, ${CELL_SIZE}px)`,
            gridTemplateRows: `repeat(${rows}, ${CELL_SIZE}px)`,
            gap: CELL_GAP,
            gridAutoFlow: 'column',
          }}
          role='grid'
          aria-label='Workout calendar'
        >
          {[...Array(columns)]
            .map((_, columnIndex: number) =>
              [...Array(rows)]
                .map((_, rowIndex: number) => {
                  const date = calculateCellDate(variant, columnIndex, rowIndex)
                  const dayWorkouts = getWorkoutsForDate(workouts, date)
                  const checked = dayWorkouts.some(isWorkoutCompleted)
                  const workoutCount =
                    dayWorkouts.filter(isWorkoutCompleted).length

                  return (
                    <CalendarCell
                      key={`calendar-${variant}-${rowIndex}-${columnIndex}`}
                      date={date}
                      checked={checked}
                      workoutCount={workoutCount}
                      variant={variant}
                      columnIndex={columnIndex}
                      rowIndex={rowIndex}
                      isDark={isDark}
                    />
                  )
                })
                .reverse()
            )
            .reverse()
            .flat()}
        </div>
      </Flex>
    </div>
  )
}

export default Calendar
