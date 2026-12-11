'use client'

import { useActionState } from 'react'
import LoadingButton from '@/components/LoadingButton'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { initialCreateTaskState } from '@/lib/tasks/initial-create-task-state'
import { TaskFormState } from '@/types/tasks'
import { Task } from '@/db/types'
import { Button } from '@/components/ui/button'

export interface TaskFormProps {
  onSuccess: () => void
  onCancel?: () => void
  initialValues?: Pick<Task, 'title' | 'description'>
  action: (prev: TaskFormState, formData: FormData) => Promise<TaskFormState>
  formDescription: string
  submitText: string
  submitLoadingText: string
}

const TaskForm = ({
  onSuccess,
  onCancel,
  initialValues,
  action,
  formDescription,
  submitText,
  submitLoadingText,
}: TaskFormProps) => {
  const [state, formAction, isPending] = useActionState(
    async (prev: TaskFormState, formData: FormData) => {
      const result = await action(prev, formData)
      if (result.status === 'success') {
        onSuccess()
      }
      return result
    },
    initialCreateTaskState(
      initialValues
        ? { title: initialValues.title, description: initialValues.description }
        : {},
    ),
  )

  return (
    <form action={formAction}>
      <FieldSet>
        <FieldDescription>{formDescription}</FieldDescription>
        <FieldGroup>
          <Field data-invalid={!!state.errors.title}>
            <FieldLabel htmlFor="title">Title</FieldLabel>
            <Input
              id="title"
              name="title"
              aria-invalid={!!state.errors.title}
              defaultValue={state.values.title}
            />
            <FieldError>{state.errors.title}</FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor="description">Description</FieldLabel>
            <Textarea
              id="description"
              name="description"
              defaultValue={state.values.description}
            />
          </Field>
        </FieldGroup>
      </FieldSet>
      <div className="mt-5 flex w-full justify-end gap-x-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <LoadingButton
          type="submit"
          loading={isPending}
          loadingText={submitLoadingText}
        >
          {submitText}
        </LoadingButton>
      </div>
    </form>
  )
}

export default TaskForm
