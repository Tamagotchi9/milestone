'use client'

import { cn } from 'cn'
import { useDroppable } from '@dnd-kit/core'
import type { Task } from '@/db/types'
import type { TodayTask } from '@/lib/tasks/get-today-tasks'
import TaskRow from '@/components/tasks/TaskRow'
import QuickAddTask from '@/components/tasks/QuickAddTask'
import { TASK_SECTION } from '@/lib/tasks/sections'

interface TaskSectionProps {
  priority: Task['priority']
  tasks: TodayTask[]
}

const TaskSection = ({ priority, tasks }: TaskSectionProps) => {
  const section = TASK_SECTION[priority]
  const headingId = `section-${priority}`
  const done = tasks.filter((task) => task.completedAt !== null).length
  const { setNodeRef, isOver } = useDroppable({ id: priority })

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      data-over={isOver || undefined}
      className={cn(
        'flex flex-col gap-2 rounded-2xl border p-3 transition-shadow sm:p-4',
        'data-over:ring-2',
        section.className,
      )}
    >
      <header className="flex items-start justify-between gap-4 px-3 pt-1">
        <div>
          <h2
            id={headingId}
            className="flex items-center gap-2 font-heading text-base font-semibold"
          >
            <span
              aria-hidden
              className={cn('size-2 rounded-full', section.dotClassName)}
            />
            {section.title}
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {section.description}
          </p>
        </div>
        {tasks.length > 0 && (
          <p className="shrink-0 pt-0.5 text-sm text-muted-foreground tabular-nums">
            {done}/{tasks.length}
            <span className="sr-only"> done</span>
          </p>
        )}
      </header>
      {tasks.length > 0 ? (
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskRow task={task} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-3 py-2 text-sm text-muted-foreground">
          Nothing here yet.
        </p>
      )}
      <QuickAddTask priority={priority} />
    </section>
  )
}

export default TaskSection
