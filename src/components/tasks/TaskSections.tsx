'use client'

import { startTransition, useId, useOptimistic, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
} from '@dnd-kit/core'
import { GripVerticalIcon } from 'lucide-react'
import type { Task } from '@/db/types'
import type { TodayTask } from '@/lib/tasks/get-today-tasks'
import TaskSection from '@/components/tasks/TaskSection'
import { TASK_SECTION, TASK_SECTION_ORDER } from '@/lib/tasks/sections'
import { isTaskPriority } from '@/lib/tasks/is-task-priority'
import { updateTaskPriority } from '@/app/dashboard/tasks/actions'

interface TaskSectionsProps {
  tasks: TodayTask[]
}

interface PriorityMove {
  id: string
  priority: Task['priority']
}

const sectionTitle = (id: string | number) =>
  isTaskPriority(id) ? TASK_SECTION[id].title : 'a section'

// What a screen reader hears while a task is dragged; the defaults would
// read out the task's id.
const announcements: Announcements = {
  onDragStart: ({ active }) =>
    `Picked up ${active.data.current?.title}. Move it to another section.`,
  onDragOver: ({ active, over }) =>
    over
      ? `${active.data.current?.title} is over ${sectionTitle(over.id)}.`
      : `${active.data.current?.title} is not over a section.`,
  onDragEnd: ({ active, over }) =>
    over
      ? `${active.data.current?.title} was moved to ${sectionTitle(over.id)}.`
      : `${active.data.current?.title} was dropped where it was.`,
  onDragCancel: ({ active }) =>
    `Moving ${active.data.current?.title} was cancelled.`,
}

// With the keyboard, the arrow keys move a dragged task a whole section up or
// down instead of a few pixels at a time.
const sectionKeyboardCoordinates: KeyboardCoordinateGetter = (
  event,
  { currentCoordinates, context: { over, droppableRects, collisionRect } },
) => {
  const step =
    event.code === 'ArrowDown' ? 1 : event.code === 'ArrowUp' ? -1 : 0
  if (step === 0 || !isTaskPriority(over?.id)) return
  event.preventDefault()
  const target = TASK_SECTION_ORDER[TASK_SECTION_ORDER.indexOf(over.id) + step]
  const rect = target && droppableRects.get(target)
  if (!rect || !collisionRect) return currentCoordinates
  return {
    x: currentCoordinates.x,
    y: rect.top + (rect.height - collisionRect.height) / 2,
  }
}

const TaskSections = ({ tasks }: TaskSectionsProps) => {
  const [optimisticTasks, moveTask] = useOptimistic(
    tasks,
    (current, { id, priority }: PriorityMove) =>
      current.map((task) => (task.id === id ? { ...task, priority } : task)),
  )
  const [draggedTitle, setDraggedTitle] = useState<string | null>(null)
  // A stable id, so the aria ids dnd-kit renders match after hydration.
  const dndId = useId()
  const sensors = useSensors(
    // A few pixels of travel before a drag starts, so a click stays a click.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sectionKeyboardCoordinates,
    }),
  )

  const handleDragStart = ({ active }: DragStartEvent) => {
    setDraggedTitle(active.data.current?.title ?? null)
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDraggedTitle(null)
    const id = String(active.id)
    const priority = over?.id
    const task = optimisticTasks.find((task) => task.id === id)
    if (!task || !isTaskPriority(priority) || priority === task.priority) return
    startTransition(async () => {
      moveTask({ id, priority })
      await updateTaskPriority(id, priority)
    })
  }

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      accessibility={{ announcements }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDraggedTitle(null)}
    >
      {TASK_SECTION_ORDER.map((priority) => (
        <TaskSection
          key={priority}
          priority={priority}
          tasks={optimisticTasks.filter((task) => task.priority === priority)}
        />
      ))}
      <DragOverlay dropAnimation={null}>
        {draggedTitle !== null && (
          <div className="flex min-h-11 cursor-grabbing items-center gap-2 rounded-lg border bg-background px-3 py-1.5 shadow-lg">
            <GripVerticalIcon
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span className="truncate">{draggedTitle}</span>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}

export default TaskSections
