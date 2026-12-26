'use client'

import Link from 'next/link'
import { cn } from 'cn'
import { useDraggable } from '@dnd-kit/core'
import { GripVerticalIcon } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import DeleteTaskDialog from '@/components/tasks/DeleteTaskDialog'
import FocusButton from '@/components/pomodoro/FocusButton'
import PomodoroCount from '@/components/pomodoro/PomodoroCount'
import { useTaskCompleted } from '@/hooks/use-task-completed'
import type { TodayTask } from '@/lib/tasks/get-today-tasks'

interface TaskRowProps {
  task: Pick<
    TodayTask,
    'id' | 'title' | 'completedAt' | 'carriedOver' | 'pomodoros'
  >
}

const TaskRow = ({ task }: TaskRowProps) => {
  const [completed, setCompleted] = useTaskCompleted(
    task.id,
    task.completedAt !== null,
  )
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, isDragging } =
    useDraggable({ id: task.id, data: { title: task.title } })

  return (
    <div
      ref={setNodeRef}
      data-completed={completed || undefined}
      data-dragging={isDragging || undefined}
      className="group/task flex min-h-11 items-center gap-3 rounded-lg py-1.5 pr-3 pl-1 transition-colors hover:bg-background/60 data-completed:opacity-70 data-dragging:opacity-40"
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Move ${task.title}`}
        className="-mr-2 flex size-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-muted-foreground opacity-0 transition-opacity outline-none group-hover/task:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing pointer-coarse:opacity-100"
      >
        <GripVerticalIcon aria-hidden className="size-4" />
      </button>
      <Checkbox
        checked={completed}
        onCheckedChange={(checked) => setCompleted(checked === true)}
        aria-label={`Done: ${task.title}`}
        className="size-5 rounded-full bg-background [&_svg]:size-3.5"
      />
      <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
        <Link
          href={`/dashboard/tasks/${task.id}`}
          scroll={false}
          className={cn(
            'rounded-sm [overflow-wrap:anywhere] decoration-2 underline-offset-2 transition-colors outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring',
            completed &&
              'text-muted-foreground line-through decoration-current/60 hover:line-through',
          )}
        >
          {task.title}
        </Link>
        {task.carriedOver && !completed && (
          <span className="text-xs text-muted-foreground">carried over</span>
        )}
        <PomodoroCount count={task.pomodoros} />
      </div>
      <div className="flex items-center opacity-0 transition-opacity group-focus-within/task:opacity-100 group-hover/task:opacity-100 pointer-coarse:opacity-100">
        {!completed && (
          <FocusButton task={{ id: task.id, title: task.title }} />
        )}
        <DeleteTaskDialog taskId={task.id} taskTitle={task.title} />
      </div>
    </div>
  )
}

export default TaskRow
