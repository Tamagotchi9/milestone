'use client'

import Link from 'next/link'
import { cn } from 'cn'
import { Checkbox } from '@/components/ui/checkbox'
import { useTaskCompleted } from '@/hooks/use-task-completed'
import type { Subtask } from '@/lib/tasks/get-subtasks'

interface SubtaskRowProps {
  subtask: Subtask
}

// A subtask in its task's sheet: tick it off here, or open it to edit or
// delete it.
const SubtaskRow = ({ subtask }: SubtaskRowProps) => {
  const [completed, setCompleted] = useTaskCompleted(
    subtask.id,
    subtask.completedAt !== null,
  )

  return (
    <div className="flex min-h-9 items-center gap-3">
      <Checkbox
        checked={completed}
        onCheckedChange={(checked) => setCompleted(checked === true)}
        aria-label={`Done: ${subtask.title}`}
        className="size-5 rounded-full [&_svg]:size-3.5"
      />
      <Link
        href={`/dashboard/tasks/${subtask.id}`}
        scroll={false}
        className={cn(
          'min-w-0 rounded-sm [overflow-wrap:anywhere] decoration-2 underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring',
          completed &&
            'text-muted-foreground line-through decoration-current/60 hover:line-through',
        )}
      >
        {subtask.title}
      </Link>
    </div>
  )
}

export default SubtaskRow
