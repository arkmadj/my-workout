/**
 * Type declarations for react-beautiful-dnd
 *
 * Provides TypeScript type definitions for the drag-and-drop library.
 * These are the core types needed for the Exercises component.
 */

declare module 'react-beautiful-dnd' {
  import type { ReactElement, ReactNode } from 'react'

  // ============================================================================
  // Core Types
  // ============================================================================

  /** Unique identifier for draggable and droppable items */
  export type DraggableId = string
  export type DroppableId = string
  export type TypeId = string

  /** Movement mode for dragging */
  export type MovementMode = 'FLUID' | 'SNAP'

  /** Direction of the droppable container */
  export type Direction = 'horizontal' | 'vertical'

  // ============================================================================
  // Position Types
  // ============================================================================

  /** 2D position coordinates */
  export interface Position {
    x: number
    y: number
  }

  /** Bounding box rect */
  export interface DraggableRubric {
    draggableId: DraggableId
    type: TypeId
    source: DraggableLocation
  }

  // ============================================================================
  // Location Types
  // ============================================================================

  /** Location of a draggable within a droppable */
  export interface DraggableLocation {
    droppableId: DroppableId
    index: number
  }

  // ============================================================================
  // Result Types
  // ============================================================================

  /** Result object provided to onDragEnd callback */
  export interface DropResult {
    draggableId: DraggableId
    type: TypeId
    source: DraggableLocation
    destination: DraggableLocation | null
    reason: 'DROP' | 'CANCEL'
    mode: MovementMode
    combine: null | {
      draggableId: DraggableId
      droppableId: DroppableId
    }
  }

  // ============================================================================
  // Provided Objects
  // ============================================================================

  /** Props provided by Droppable to its children */
  export interface DroppableProvided {
    innerRef: (element: HTMLElement | null) => void
    droppableProps: {
      'data-rbd-droppable-id': DroppableId
      'data-rbd-droppable-context-id': string
    }
    placeholder: ReactNode
  }

  /** State snapshot provided by Droppable */
  export interface DroppableStateSnapshot {
    isDraggingOver: boolean
    draggingOverWith: DraggableId | null
    draggingFromThisWith: DraggableId | null
    isUsingPlaceholder: boolean
  }

  /** Props provided by Draggable to its children */
  export interface DraggableProvided {
    innerRef: (element: HTMLElement | null) => void
    draggableProps: {
      'data-rbd-draggable-context-id': string
      'data-rbd-draggable-id': DraggableId
      style?: React.CSSProperties
      onTransitionEnd?: React.TransitionEventHandler<HTMLElement>
    }
    dragHandleProps: {
      'data-rbd-drag-handle-draggable-id': DraggableId
      'data-rbd-drag-handle-context-id': string
      'aria-describedby': string
      role: string
      tabIndex: number
      draggable: boolean
      onDragStart: React.DragEventHandler<HTMLElement>
    } | null
  }

  /** State snapshot provided by Draggable */
  export interface DraggableStateSnapshot {
    isDragging: boolean
    isDropAnimating: boolean
    isClone: boolean
    dropAnimation: {
      duration: number
      curve: string
      moveTo: Position
      opacity: number
      scale: number
    } | null
    draggingOver: DroppableId | null
    combineWith: DraggableId | null
    combineTargetFor: DraggableId | null
    mode: MovementMode | null
  }

  // ============================================================================
  // Component Props
  // ============================================================================

  /** Props for DragDropContext component */
  export interface DragDropContextProps {
    onDragEnd: (result: DropResult) => void
    onDragStart?: (initial: DraggableRubric) => void
    onDragUpdate?: (
      update: DraggableRubric & { destination: DraggableLocation | null }
    ) => void
    children: ReactNode
  }

  /** Props for Droppable component */
  export interface DroppableProps {
    droppableId: DroppableId
    type?: TypeId
    mode?: 'standard' | 'virtual'
    isDropDisabled?: boolean
    isCombineEnabled?: boolean
    direction?: Direction
    ignoreContainerClipping?: boolean
    renderClone?: (
      provided: DraggableProvided,
      snapshot: DraggableStateSnapshot,
      rubric: DraggableRubric
    ) => ReactElement
    getContainerForClone?: () => HTMLElement
    children: (
      provided: DroppableProvided,
      snapshot: DroppableStateSnapshot
    ) => ReactElement
  }

  /** Props for Draggable component */
  export interface DraggableProps {
    draggableId: DraggableId
    index: number
    isDragDisabled?: boolean
    disableInteractiveElementBlocking?: boolean
    shouldRespectForcePress?: boolean
    children: (
      provided: DraggableProvided,
      snapshot: DraggableStateSnapshot
    ) => ReactElement
  }

  // ============================================================================
  // Components
  // ============================================================================

  export const DragDropContext: React.FC<DragDropContextProps>
  export const Droppable: React.FC<DroppableProps>
  export const Draggable: React.FC<DraggableProps>
}
