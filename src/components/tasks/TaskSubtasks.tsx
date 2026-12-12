import type { Subtask } from '@/lib/tasks/get-subtasks'
import SubtaskRow from '@/components/tasks/SubtaskRow'
import QuickAddSubtask from '@/components/tasks/QuickAddSubtask'

interface TaskSubtasksProps {
  parentId: string
  subtasks: Subtask[]
}

const TaskSubtasks = ({ parentId, subtasks }: TaskSubtasksProps) => {
  const done = subtasks.filter((subtask) => subtask.completedAt !== null).length

  return (
    <section aria-labelledby="subtasks-heading" className="flex flex-col gap-2">
      <header className="flex items-baseline justify-between gap-4">
        <h2 id="subtasks-heading" className="font-heading font-semibold">
          Subtasks
        </h2>
        {subtasks.length > 0 && (
          <p className="text-sm text-muted-foreground tabular-nums">
            {done}/{subtasks.length}
            <span className="sr-only"> done</span>
          </p>
        )}
      </header>
      {subtasks.length > 0 && (
        <ul>
          {subtasks.map((subtask) => (
            <li key={subtask.id}>
              <SubtaskRow subtask={subtask} />
            </li>
          ))}
        </ul>
      )}
      <QuickAddSubtask parentId={parentId} />
    </section>
  )
}

export default TaskSubtasks
