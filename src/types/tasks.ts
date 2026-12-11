import { NewTask } from '@/db/types'

export type TaskFieldErrors = Partial<Record<'title' | 'description', string>>
export type TaskFieldValues = {
  title: string
  description: string
}

export type ParseResult =
  | { ok: true; data: Pick<NewTask, 'title' | 'description' | 'priority'> }
  | { ok: false; errors: TaskFieldErrors }

export type TaskFormState = {
  status: 'idle' | 'success' | 'error'
  errors: TaskFieldErrors
  values: TaskFieldValues
}
