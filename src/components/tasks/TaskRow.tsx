'use client'

import Link from 'next/link'
import { cn } from 'cn'
import { Checkbox } from '@/components/ui/checkbox'
import DeleteTaskDialog from '@/components/tasks/DeleteTaskDialog'
import { useTaskCompleted } from '@/hooks/use-task-completed'
import type { TodayTask } from '@/lib/tasks/get-today-tasks'

interface TaskRowProps {
  task: Pick<TodayTask, 'id' | 'title' | 'completedAt' | 'carriedOver'>
}

// One task of a priority section: tick it off, open it in the sheet by its
// title, or delete it. A done task stays in the list, struck through.
const TaskRow = ({ task }: TaskRowProps) => {
  const [completed, setCompleted] = useTaskCompleted(
    task.id,
    task.completedAt !== null,
  )

  return (
    <div
      data-completed={completed || undefined}
      className="group/task flex min-h-11 items-center gap-3 rounded-lg px-3 py-1.5 transition-colors hover:bg-background/60 data-completed:opacity-70"
    >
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
      </div>
      <div className="opacity-0 transition-opacity group-focus-within/task:opacity-100 group-hover/task:opacity-100 pointer-coarse:opacity-100">
        <DeleteTaskDialog taskId={task.id} taskTitle={task.title} />
      </div>
    </div>
  )
}

export default TaskRow
