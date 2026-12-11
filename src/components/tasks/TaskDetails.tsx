import { CalendarIcon } from 'lucide-react'
import { cn } from 'cn'
import { getTask } from '@/lib/tasks/get-task'
import { formatDeadline } from '@/lib/tasks/format-deadline'
import TaskEditable from '@/components/tasks/TaskEditable'
import TaskPriorityMenu from '@/components/tasks/TaskPriorityMenu'
import TaskDoneCheckbox from '@/components/tasks/TaskDoneCheckbox'

interface TaskDetailsProps {
  id: string
}

const TaskDetails = async ({ id }: TaskDetailsProps) => {
  const task = await getTask(id)

  return (
    // Only the fields the client form needs cross into the RSC payload.
    <TaskEditable
      task={{ id: task.id, title: task.title, description: task.description }}
    >
      <article className="flex max-w-3xl flex-col gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <TaskPriorityMenu id={task.id} priority={task.priority} />
          <TaskDoneCheckbox
            id={task.id}
            completed={task.completedAt !== null}
          />
        </div>
        <h1
          className={cn(
            'text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]',
            task.completedAt !== null &&
              'text-muted-foreground line-through decoration-2',
          )}
        >
          {task.title}
        </h1>
        {task.description && (
          <p className="leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line text-muted-foreground">
            {task.description}
          </p>
        )}
        {task.deadline && (
          <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarIcon aria-hidden className="size-4 shrink-0" />
            <span className="sr-only">Deadline:</span>
            <time dateTime={task.deadline}>
              {formatDeadline(task.deadline)}
            </time>
          </p>
        )}
      </article>
    </TaskEditable>
  )
}

export default TaskDetails
