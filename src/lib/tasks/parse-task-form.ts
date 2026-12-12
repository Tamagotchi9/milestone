import { ParseResult } from '@/types/tasks'
import { getString } from '@/lib/tasks/get-string'
import { isTaskPriority } from '@/lib/tasks/is-task-priority'

export const parseTaskForm = (formData: FormData): ParseResult => {
  const title = getString(formData.get('title')).trim()

  if (!title)
    return {
      ok: false,
      errors: {
        title: 'Title is required',
      },
    }

  const description = getString(formData.get('description')).trim()
  const priority = formData.get('priority')

  return {
    ok: true,
    data: {
      title,
      description: description || null,
      ...(isTaskPriority(priority) && { priority }),
    },
  }
}
