import { CalendarIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { getTask } from '@/lib/tasks/get-task'
import { formatDeadline } from '@/lib/tasks/format-deadline'
import { TASK_PRIORITY_LABEL, TASK_STATUS_LABEL } from '@/lib/tasks/labels'
import TaskEditable from '@/components/tasks/TaskEditable'

interface TaskDetailsProps {
  id: string
}

const TaskDetails = async ({ id }: TaskDetailsProps) => {
  const task = await getTask(id)

  return (
    <TaskEditable task={task}>
      <article className="flex max-w-3xl flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            <span className="sr-only">Priority:</span>
            {TASK_PRIORITY_LABEL[task.priority]}
          </Badge>
          <Badge variant="outline">
            <span className="sr-only">Status:</span>
            {TASK_STATUS_LABEL[task.status]}
          </Badge>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]">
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
