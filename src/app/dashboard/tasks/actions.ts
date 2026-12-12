'use server'

import { withUserDb } from '@/db/with-user-db'
import { tasks } from '@/db/schema'
import { refresh } from 'next/cache'
import { parseTaskForm } from '@/lib/tasks/parse-task-form'
import { TaskFormState } from '@/types/tasks'
import { getString } from '@/lib/tasks/get-string'
import { initialCreateTaskState } from '@/lib/tasks/initial-create-task-state'
import { eq, sql } from 'drizzle-orm'
import { isUuid } from '@/lib/is-uuid'
import { isTaskPriority } from '@/lib/tasks/is-task-priority'

export const createTask = async (
  _prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> => {
  const parsedFormData = parseTaskForm(formData)

  if (!parsedFormData.ok)
    return {
      status: 'error',
      errors: parsedFormData.errors,
      values: {
        title: getString(formData.get('title')),
        description: getString(formData.get('description')),
      },
    }
  await withUserDb(
    async (tx) => await tx.insert(tasks).values(parsedFormData.data),
  )
  refresh()
  return {
    ...initialCreateTaskState({}),
    status: 'success',
  }
}

// One level only: a subtask belongs to a top-level task. RLS already hides
// other users' tasks, so a parent that is not found is not the user's.
export const createSubtask = async (
  parentId: unknown,
  _prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> => {
  if (!isUuid(parentId)) {
    throw new Error('Invalid task id')
  }

  const parsedFormData = parseTaskForm(formData)
  if (!parsedFormData.ok)
    return {
      status: 'error',
      errors: parsedFormData.errors,
      values: {
        title: getString(formData.get('title')),
        description: '',
      },
    }

  await withUserDb(async (tx) => {
    const [parent] = await tx
      .select({ parentTaskId: tasks.parentTaskId })
      .from(tasks)
      .where(eq(tasks.id, parentId))
    if (!parent) {
      throw new Error('Task not found')
    }
    if (parent.parentTaskId !== null) {
      throw new Error('A subtask cannot have subtasks')
    }
    await tx
      .insert(tasks)
      .values({ title: parsedFormData.data.title, parentTaskId: parentId })
  })
  refresh()
  return {
    ...initialCreateTaskState({}),
    status: 'success',
  }
}

export const updateTask = async (
  id: unknown,
  _prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> => {
  if (!isUuid(id)) {
    throw new Error('Invalid task id')
  }

  const parsedFormData = parseTaskForm(formData)
  if (!parsedFormData.ok)
    return {
      status: 'error',
      errors: parsedFormData.errors,
      values: {
        title: getString(formData.get('title')),
        description: getString(formData.get('description')),
      },
    }

  await withUserDb((tx) =>
    tx.update(tasks).set(parsedFormData.data).where(eq(tasks.id, id)),
  )
  refresh()
  return {
    ...initialCreateTaskState({
      title: parsedFormData.data.title,
      description: parsedFormData.data.description ?? '',
    }),
    status: 'success',
  }
}

export const deleteTask = async (id: unknown) => {
  if (!isUuid(id)) return
  await withUserDb((tx) => tx.delete(tasks).where(eq(tasks.id, id)))
  refresh()
}

export const updateTaskPriority = async (id: unknown, newPriority: unknown) => {
  if (!isUuid(id)) {
    throw new Error('Invalid task id')
  }
  if (!isTaskPriority(newPriority)) {
    throw new Error('Invalid priority')
  }
  await withUserDb((tx) =>
    tx.update(tasks).set({ priority: newPriority }).where(eq(tasks.id, id)),
  )
  refresh()
}

export const setTaskCompleted = async (id: unknown, completed: unknown) => {
  if (!isUuid(id)) {
    throw new Error('Invalid task id')
  }
  if (typeof completed !== 'boolean') {
    throw new Error('Invalid completed flag')
  }
  await withUserDb((tx) =>
    tx
      .update(tasks)
      .set(
        completed
          ? {
              completedAt: sql`now()`,
              // A task carried over from an earlier day is done today, so it
              // moves to today and stays in today's list once it is ticked.
              plannedFor: sql`greatest(${tasks.plannedFor}, public.app_today())`,
            }
          : { completedAt: null },
      )
      .where(eq(tasks.id, id)),
  )
  refresh()
}
