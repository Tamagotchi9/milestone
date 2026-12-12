'use client'

import { useActionState } from 'react'
import { PlusIcon } from 'lucide-react'
import { createSubtask } from '@/app/dashboard/tasks/actions'
import { Field, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import LoadingButton from '@/components/LoadingButton'
import { initialCreateTaskState } from '@/lib/tasks/initial-create-task-state'

interface QuickAddSubtaskProps {
  parentId: string
}

// Adds a subtask in the task sheet the way QuickAddTask adds a task: type
// and press Enter. The field clears on success and keeps the text on error.
const QuickAddSubtask = ({ parentId }: QuickAddSubtaskProps) => {
  const [state, formAction, isPending] = useActionState(
    createSubtask.bind(null, parentId),
    initialCreateTaskState({}),
  )

  return (
    <form action={formAction}>
      <Field data-invalid={!!state.errors.title}>
        <div className="flex items-center gap-2">
          <Input
            name="title"
            aria-label="Add a subtask"
            placeholder="Add a subtask…"
            autoComplete="off"
            aria-invalid={!!state.errors.title}
            defaultValue={state.values.title}
          />
          <LoadingButton
            type="submit"
            variant="ghost"
            size="icon"
            loading={isPending}
            loadingText=""
            aria-label="Add subtask"
          >
            <PlusIcon />
          </LoadingButton>
        </div>
        <FieldError>{state.errors.title}</FieldError>
      </Field>
    </form>
  )
}

export default QuickAddSubtask
