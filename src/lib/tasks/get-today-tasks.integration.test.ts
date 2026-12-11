import { describe, it, afterAll, beforeEach, expect, vi } from 'vitest'
import { sql } from 'drizzle-orm'
import {
  createTestUser,
  closeOwnerDb,
  deleteTestUsers,
} from '@/db/integration-fixtures'
import { withClaims } from '@/db/with-claims'
import { getTodayTasks } from '@/lib/tasks/get-today-tasks'
import { tasks } from '@/db/schema'
import type { NewTask } from '@/db/types'
import { auth } from '@/lib/auth/server'

vi.mock('@/lib/auth/server', () => ({
  auth: { getSession: vi.fn() },
}))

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

const insertTask = (userId: string, values: NewTask) =>
  withClaims(userId, (tx) => tx.insert(tasks).values(values))

const shiftDay = (day: string, days: number) => {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

const done = '2026-01-01T10:00:00+00:00'

let alice: string
let bob: string
let today: string

beforeEach(async () => {
  vi.clearAllMocks()
  signOut()

  alice = await createTestUser()
  bob = await createTestUser()
  // Today in the app's time zone, as the database sees it.
  const {
    rows: [row],
  } = await withClaims(alice, (tx) =>
    tx.execute<{ today: string }>(
      sql`select public.app_today()::text as today`,
    ),
  )
  today = row.today
})

afterAll(async () => {
  await deleteTestUsers()
  await closeOwnerDb()
})

const titles = (result: Awaited<ReturnType<typeof getTodayTasks>>) =>
  result.tasks.map((task) => task.title)

describe('getTodayTasks', () => {
  it("returns today's date from the database as YYYY-MM-DD", async () => {
    signInAs(alice)

    const result = await getTodayTasks()

    expect(result.today).toBe(today)
    expect(result.tasks).toEqual([])
  })

  it("lists today's tasks, done or not, open ones first", async () => {
    await insertTask(alice, { title: 'Done today', completedAt: done })
    await insertTask(alice, { title: 'Open today', priority: 'high' })

    signInAs(alice)
    const result = await getTodayTasks()

    expect(result.tasks).toEqual([
      expect.objectContaining({
        title: 'Open today',
        priority: 'high',
        completedAt: null,
        carriedOver: false,
      }),
      expect.objectContaining({ title: 'Done today', carriedOver: false }),
    ])
  })

  it('carries over undone tasks from earlier days, oldest first', async () => {
    await insertTask(alice, { title: 'Today' })
    await insertTask(alice, {
      title: 'Yesterday',
      plannedFor: shiftDay(today, -1),
    })
    await insertTask(alice, {
      title: 'Last week',
      plannedFor: shiftDay(today, -7),
    })

    signInAs(alice)
    const result = await getTodayTasks()

    expect(titles(result)).toEqual(['Last week', 'Yesterday', 'Today'])
    expect(result.tasks.map((task) => task.carriedOver)).toEqual([
      true,
      true,
      false,
    ])
  })

  it('leaves out tasks done on earlier days', async () => {
    await insertTask(alice, {
      title: 'Done yesterday',
      plannedFor: shiftDay(today, -1),
      completedAt: done,
    })

    signInAs(alice)

    expect(titles(await getTodayTasks())).toEqual([])
  })

  it('leaves out tasks planned for a later day', async () => {
    await insertTask(alice, {
      title: 'Tomorrow',
      plannedFor: shiftDay(today, 1),
    })

    signInAs(alice)

    expect(titles(await getTodayTasks())).toEqual([])
  })

  it('returns only the signed in user tasks', async () => {
    await insertTask(alice, { title: 'Alice task' })
    await insertTask(bob, { title: 'Bob task' })

    signInAs(alice)

    expect(titles(await getTodayTasks())).toEqual(['Alice task'])
  })

  it('redirects a signed out user to sign in', async () => {
    await expect(getTodayTasks()).rejects.toThrow('Redirected to /auth/sign-in')
  })
})
