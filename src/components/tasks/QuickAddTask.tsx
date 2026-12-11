'use client'

import { useActionState } from 'react'
import { PlusIcon } from 'lucide-react'
import { createTask } from '@/app/dashboard/tasks/actions'
import { Field, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import LoadingButton from '@/components/LoadingButton'
import { initialCreateTaskState } from '@/lib/tasks/initial-create-task-state'
import { TASK_PRIORITY_LABEL } from '@/lib/tasks/labels'
import type { Task } from '@/db/types'

interface QuickAddTaskProps {
  priority: Task['priority']
}

// Adds a task to today's plan in one priority section: type and press Enter.
// React resets the form after a successful action, so the field clears; on a
// validation error it comes back with what was typed.
const QuickAddTask = ({ priority }: QuickAddTaskProps) => {
  const [state, formAction, isPending] = useActionState(
    createTask,
    initialCreateTaskState({}),
  )
  const label = `Add a ${TASK_PRIORITY_LABEL[priority].toLowerCase()} priority task`

  return (
    <form action={formAction}>
      <input type="hidden" name="priority" value={priority} />
      <Field data-invalid={!!state.errors.title}>
        <div className="flex items-center gap-2">
          <Input
            name="title"
            aria-label={label}
            placeholder="Add a task…"
            autoComplete="off"
            aria-invalid={!!state.errors.title}
            defaultValue={state.values.title}
            className="bg-background/70"
          />
          <LoadingButton
            type="submit"
            variant="ghost"
            size="icon"
            loading={isPending}
            loadingText=""
            aria-label="Add"
          >
            <PlusIcon />
          </LoadingButton>
        </div>
        <FieldError>{state.errors.title}</FieldError>
      </Field>
    </form>
  )
}

export default QuickAddTask
