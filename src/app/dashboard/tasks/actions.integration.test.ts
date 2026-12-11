import { describe, it, vi, beforeEach, expect, afterAll } from 'vitest'
import { refresh } from 'next/cache'
import { auth } from '@/lib/auth/server'
import {
  closeOwnerDb,
  createTestUser,
  deleteTestUsers,
} from '@/db/integration-fixtures'
import { withClaims } from '@/db/with-claims'
import { tasks } from '@/db/schema'
import type { NewTask } from '@/db/types'
import {
  deleteTask,
  updateTask,
  updateTaskPriority,
  createTask,
  setTaskCompleted,
} from '@/app/dashboard/tasks/actions'
import { initialCreateTaskState } from '@/lib/tasks/initial-create-task-state'
import { eq, sql } from 'drizzle-orm'

vi.mock('next/cache', () => ({
  refresh: vi.fn(),
}))

vi.mock('@/lib/auth/server', () => ({
  auth: { getSession: vi.fn() },
}))

// The real redirect() throws an internal NEXT_REDIRECT error. The mock keeps
// the throw, so the action still stops there, with a message to assert on.
vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`Redirected to ${url}`)
  }),
}))

type Session = Awaited<ReturnType<typeof auth.getSession>>

const signInAs = (userId: string) =>
  vi
    .mocked(auth.getSession)
    .mockResolvedValue({ data: { user: { id: userId } } } as Session)

const signOut = () =>
  vi.mocked(auth.getSession).mockResolvedValue({ data: null } as Session)

const insertTask = async (userId: string, values: NewTask) => {
  const [task] = await withClaims(userId, (tx) =>
    tx.insert(tasks).values(values).returning({ id: tasks.id }),
  )
  return task
}

const getTaskIds = (userId: string) =>
  withClaims(userId, (tx) => tx.select({ id: tasks.id }).from(tasks))

const getTaskFields = async (userId: string, id: string) => {
  const [task] = await withClaims(userId, (tx) =>
    tx
      .select({ title: tasks.title, description: tasks.description })
      .from(tasks)
      .where(eq(tasks.id, id)),
  )
  return task
}

const getTaskPriority = async (userId: string, id: string) => {
  const [task] = await withClaims(userId, (tx) =>
    tx.select({ priority: tasks.priority }).from(tasks).where(eq(tasks.id, id)),
  )
  return task?.priority
}

const getTaskDay = async (userId: string, id: string) => {
  const [task] = await withClaims(userId, (tx) =>
    tx
      .select({
        plannedFor: tasks.plannedFor,
        completedAt: tasks.completedAt,
      })
      .from(tasks)
      .where(eq(tasks.id, id)),
  )
  return task
}

const getOwnTasks = (userId: string) =>
  withClaims(userId, (tx) =>
    tx
      .select({
        title: tasks.title,
        priority: tasks.priority,
        plannedFor: tasks.plannedFor,
        completedAt: tasks.completedAt,
      })
      .from(tasks),
  )

// The app's today comes from the database (Kyiv), not from this machine.
const getAppToday = async () => {
  const {
    rows: [{ today }],
  } = await withClaims(alice, (tx) =>
    tx.execute<{ today: string }>(
      sql`select public.app_today()::text as today`,
    ),
  )
  return today
}

const daysAgo = (day: string, days: number) => {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() - days)
  return date.toISOString().slice(0, 10)
}

const buildFormData = (fields: Record<string, string>) => {
  const formData = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    formData.set(key, value)
  }
  return formData
}

const idleState = initialCreateTaskState({})

let alice: string
let bob: string

beforeEach(async () => {
  vi.clearAllMocks()
  signOut()

  alice = await createTestUser()
  bob = await createTestUser()
})

afterAll(async () => {
  await deleteTestUsers()
  await closeOwnerDb()
})

describe('Tasks server actions', () => {
  describe('deleteTask', () => {
    it('deletes own task and refreshes the page', async () => {
      const task = await insertTask(alice, { title: "Alice's task" })

      signInAs(alice)
      await deleteTask(task.id)

      expect(await getTaskIds(alice)).toEqual([])
      expect(refresh).toHaveBeenCalledOnce()
    })

    it('does not delete other user task', async () => {
      const task = await insertTask(alice, { title: "Alice's task" })

      signInAs(bob)
      await deleteTask(task.id)

      expect(await getTaskIds(alice)).toEqual([task])
    })

    it('deletes task and its subtasks', async () => {
      const mainTask = await insertTask(alice, { title: "Alice's main task" })
      await insertTask(alice, {
        title: "Subtask of Alice's main task",
        parentTaskId: mainTask.id,
      })
      expect(await getTaskIds(alice)).toHaveLength(2)

      signInAs(alice)
      await deleteTask(mainTask.id)

      expect(await getTaskIds(alice)).toEqual([])
    })

    it('deletes only subtask, not parent task', async () => {
      const mainTask = await insertTask(alice, { title: "Alice's main task" })
      const subtask = await insertTask(alice, {
        title: "Subtask of Alice's main task",
        parentTaskId: mainTask.id,
      })

      signInAs(alice)
      await deleteTask(subtask.id)

      expect(await getTaskIds(alice)).toEqual([mainTask])
    })

    it.each([
      ['a non-uuid string', 'abc'],
      ['a number', 42],
      ['undefined', undefined],
    ])(
      'ignores %s as id without touching the database',
      async (_, invalidId) => {
        const task = await insertTask(alice, { title: "Alice's task" })

        signInAs(alice)
        await deleteTask(invalidId)

        expect(await getTaskIds(alice)).toEqual([task])
        expect(auth.getSession).not.toHaveBeenCalled()
        expect(refresh).not.toHaveBeenCalled()
      },
    )

    it('redirects a signed out user to sign in and keeps the task', async () => {
      const task = await insertTask(alice, { title: "Alice's task" })

      await expect(deleteTask(task.id)).rejects.toThrow(
        'Redirected to /auth/sign-in',
      )

      expect(await getTaskIds(alice)).toEqual([task])
      expect(refresh).not.toHaveBeenCalled()
    })
  })

  describe('updateTask', () => {
    const original = { title: "Alice's task", description: 'Old description' }

    it('updates own task, refreshes the page and returns the saved values', async () => {
      const task = await insertTask(alice, original)

      signInAs(alice)
      const result = await updateTask(
        task.id,
        idleState,
        buildFormData({
          title: '  New title  ',
          description: 'New description',
        }),
      )

      expect(await getTaskFields(alice, task.id)).toEqual({
        title: 'New title',
        description: 'New description',
      })
      expect(result).toEqual({
        status: 'success',
        errors: {},
        values: { title: 'New title', description: 'New description' },
      })
      expect(refresh).toHaveBeenCalledOnce()
    })

    it('saves an empty description as null', async () => {
      const task = await insertTask(alice, original)

      signInAs(alice)
      const result = await updateTask(
        task.id,
        idleState,
        buildFormData({ title: "Alice's task", description: '   ' }),
      )

      expect(await getTaskFields(alice, task.id)).toEqual({
        title: "Alice's task",
        description: null,
      })
      expect(result.values.description).toBe('')
    })

    it('updates only the given task', async () => {
      const task = await insertTask(alice, original)
      const otherTask = await insertTask(alice, {
        title: "Alice's other task",
        description: null,
      })

      signInAs(alice)
      await updateTask(
        task.id,
        idleState,
        buildFormData({ title: 'New title' }),
      )

      expect(await getTaskFields(alice, otherTask.id)).toEqual({
        title: "Alice's other task",
        description: null,
      })
    })

    it('does not update other user task', async () => {
      const task = await insertTask(alice, original)

      signInAs(bob)
      await updateTask(
        task.id,
        idleState,
        buildFormData({ title: "Bob's title", description: "Bob's text" }),
      )

      expect(await getTaskFields(alice, task.id)).toEqual(original)
    })

    it('returns a title error with the submitted values and keeps the task', async () => {
      const task = await insertTask(alice, original)

      signInAs(alice)
      const result = await updateTask(
        task.id,
        idleState,
        buildFormData({ title: '   ', description: 'Kept text' }),
      )

      expect(result).toEqual({
        status: 'error',
        errors: { title: expect.any(String) },
        values: { title: '   ', description: 'Kept text' },
      })
      expect(await getTaskFields(alice, task.id)).toEqual(original)
      expect(refresh).not.toHaveBeenCalled()
    })

    it.each([
      ['a non-uuid string', 'abc'],
      ['a number', 42],
      ['undefined', undefined],
    ])('throws for %s as id without touching the database', async (_, id) => {
      signInAs(alice)

      await expect(
        updateTask(id, idleState, buildFormData({ title: 'New title' })),
      ).rejects.toThrow('Invalid task id')

      expect(auth.getSession).not.toHaveBeenCalled()
      expect(refresh).not.toHaveBeenCalled()
    })

    it('redirects a signed out user to sign in and keeps the task', async () => {
      const task = await insertTask(alice, original)

      await expect(
        updateTask(task.id, idleState, buildFormData({ title: 'New title' })),
      ).rejects.toThrow('Redirected to /auth/sign-in')

      expect(await getTaskFields(alice, task.id)).toEqual(original)
      expect(refresh).not.toHaveBeenCalled()
    })

    it('keeps the priority, since the edit form does not send one', async () => {
      const task = await insertTask(alice, {
        title: 'Urgent',
        priority: 'high',
      })

      signInAs(alice)
      await updateTask(
        task.id,
        idleState,
        buildFormData({ title: 'Still urgent' }),
      )

      expect(await getTaskPriority(alice, task.id)).toBe('high')
    })
  })

  describe('updateTaskPriority', () => {
    const original = {
      title: 'Edit task',
      priority: 'medium',
    } as const

    it('updates own task priority, refreshes the page', async () => {
      const task = await insertTask(alice, original)

      signInAs(alice)
      await updateTaskPriority(task.id, 'high')

      expect(await getTaskPriority(alice, task.id)).toBe('high')
      expect(refresh).toHaveBeenCalledOnce()
    })

    it('does not update other user task priority', async () => {
      const task = await insertTask(alice, original)

      signInAs(bob)
      await updateTaskPriority(task.id, 'high')

      expect(await getTaskPriority(alice, task.id)).toBe('medium')
    })

    it('updates only the given task priority', async () => {
      const task = await insertTask(alice, original)
      const otherTask = await insertTask(alice, {
        title: 'Other task',
        priority: 'low',
      })

      signInAs(alice)
      await updateTaskPriority(task.id, 'high')

      expect(await getTaskPriority(alice, task.id)).toBe('high')
      expect(await getTaskPriority(alice, otherTask.id)).toBe('low')
    })

    it.each([
      ['a non-uuid string', 'abc'],
      ['a number', 42],
      ['undefined', undefined],
    ])('throws for %s as id without touching the database', async (_, id) => {
      signInAs(alice)

      await expect(updateTaskPriority(id, 'high')).rejects.toThrow(
        'Invalid task id',
      )

      expect(auth.getSession).not.toHaveBeenCalled()
      expect(refresh).not.toHaveBeenCalled()
    })

    it.each([
      ['an unknown priority', 'urgent'],
      ['a number', 42],
      ['undefined', undefined],
      ['an empty string', ''],
    ])(
      'throws for %s as priority without touching the database',
      async (_, priority) => {
        signInAs(alice)

        const task = await insertTask(alice, original)

        await expect(updateTaskPriority(task.id, priority)).rejects.toThrow(
          'Invalid priority',
        )

        expect(auth.getSession).not.toHaveBeenCalled()
        expect(refresh).not.toHaveBeenCalled()
        expect(await getTaskPriority(alice, task.id)).toBe('medium')
      },
    )

    it('redirects a signed out user to sign in and keeps the task priority', async () => {
      const task = await insertTask(alice, original)

      await expect(updateTaskPriority(task.id, 'high')).rejects.toThrow(
        'Redirected to /auth/sign-in',
      )

      expect(await getTaskPriority(alice, task.id)).toBe('medium')
      expect(refresh).not.toHaveBeenCalled()
    })
  })
  describe('createTask', () => {
    it('creates a task for today with the priority of its section', async () => {
      signInAs(alice)

      const result = await createTask(
        idleState,
        buildFormData({ title: 'Call the bank', priority: 'high' }),
      )

      expect(result.status).toBe('success')
      expect(await getOwnTasks(alice)).toEqual([
        {
          title: 'Call the bank',
          priority: 'high',
          plannedFor: await getAppToday(),
          completedAt: null,
        },
      ])
      expect(refresh).toHaveBeenCalledOnce()
    })

    it('falls back to medium without a valid priority', async () => {
      signInAs(alice)

      await createTask(idleState, buildFormData({ title: 'No section' }))
      await createTask(
        idleState,
        buildFormData({ title: 'Bad section', priority: 'urgent' }),
      )

      const created = await getOwnTasks(alice)
      expect(created.map((task) => task.priority)).toEqual(['medium', 'medium'])
    })

    it('returns a title error and creates nothing for an empty title', async () => {
      signInAs(alice)

      const result = await createTask(
        idleState,
        buildFormData({ title: '   ', priority: 'low' }),
      )

      expect(result).toMatchObject({
        status: 'error',
        errors: { title: 'Title is required' },
      })
      expect(await getOwnTasks(alice)).toEqual([])
      expect(refresh).not.toHaveBeenCalled()
    })

    it('redirects a signed out user to sign in and creates nothing', async () => {
      await expect(
        createTask(idleState, buildFormData({ title: 'Sneaky' })),
      ).rejects.toThrow('Redirected to /auth/sign-in')

      expect(await getOwnTasks(alice)).toEqual([])
    })
  })

  describe('setTaskCompleted', () => {
    it('marks own task done, refreshes the page', async () => {
      const task = await insertTask(alice, { title: 'Done today' })

      signInAs(alice)
      await setTaskCompleted(task.id, true)

      const { completedAt, plannedFor } = await getTaskDay(alice, task.id)
      expect(completedAt).not.toBeNull()
      expect(plannedFor).toBe(await getAppToday())
      expect(refresh).toHaveBeenCalledOnce()
    })

    it('moves a carried over task to today when it is done', async () => {
      const today = await getAppToday()
      const task = await insertTask(alice, {
        title: 'Left from yesterday',
        plannedFor: daysAgo(today, 1),
      })

      signInAs(alice)
      await setTaskCompleted(task.id, true)

      expect((await getTaskDay(alice, task.id)).plannedFor).toBe(today)
    })

    it('marks a done task undone and keeps its day', async () => {
      const today = await getAppToday()
      const task = await insertTask(alice, {
        title: 'Undo me',
        plannedFor: today,
        completedAt: new Date().toISOString(),
      })

      signInAs(alice)
      await setTaskCompleted(task.id, false)

      expect(await getTaskDay(alice, task.id)).toEqual({
        plannedFor: today,
        completedAt: null,
      })
    })

    it('does not change other user task', async () => {
      const task = await insertTask(alice, { title: 'Not yours' })

      signInAs(bob)
      await setTaskCompleted(task.id, true)

      expect((await getTaskDay(alice, task.id)).completedAt).toBeNull()
    })

    it.each([
      ['a non-uuid string', 'abc'],
      ['a number', 42],
      ['undefined', undefined],
    ])('throws for %s as id without touching the database', async (_, id) => {
      signInAs(alice)

      await expect(setTaskCompleted(id, true)).rejects.toThrow(
        'Invalid task id',
      )

      expect(auth.getSession).not.toHaveBeenCalled()
      expect(refresh).not.toHaveBeenCalled()
    })

    it.each([
      ['a string', 'true'],
      ['a number', 1],
      ['undefined', undefined],
      ['null', null],
    ])(
      'throws for %s as the completed flag without touching the database',
      async (_, completed) => {
        const task = await insertTask(alice, { title: 'Strict flag' })
        signInAs(alice)

        await expect(setTaskCompleted(task.id, completed)).rejects.toThrow(
          'Invalid completed flag',
        )

        expect(auth.getSession).not.toHaveBeenCalled()
        expect((await getTaskDay(alice, task.id)).completedAt).toBeNull()
      },
    )

    it('redirects a signed out user to sign in and keeps the task undone', async () => {
      const task = await insertTask(alice, { title: 'Signed out' })

      await expect(setTaskCompleted(task.id, true)).rejects.toThrow(
        'Redirected to /auth/sign-in',
      )

      expect((await getTaskDay(alice, task.id)).completedAt).toBeNull()
      expect(refresh).not.toHaveBeenCalled()
    })
  })
})
