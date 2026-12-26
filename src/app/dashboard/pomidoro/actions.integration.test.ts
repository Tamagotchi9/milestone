import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { refresh } from 'next/cache'
import { eq, sql } from 'drizzle-orm'
import { recordFocusSession } from '@/app/dashboard/pomidoro/actions'
import {
  closeOwnerDb,
  createTestUser,
  deleteTestUsers,
} from '@/db/integration-fixtures'
import { pomodoroSessions, tasks } from '@/db/schema'
import { withClaims } from '@/db/with-claims'
import { auth } from '@/lib/auth/server'
import type { FocusSessionInput } from '@/lib/pomodoro/parse-focus-session'

vi.mock('next/cache', () => ({
  refresh: vi.fn(),
}))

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

const insertTask = async (userId: string) => {
  const [task] = await withClaims(userId, (tx) =>
    tx
      .insert(tasks)
      .values({ title: 'Call the bank' })
      .returning({ id: tasks.id }),
  )
  return task.id
}

const getSessions = (userId: string) =>
  withClaims(userId, (tx) =>
    tx
      .select({
        id: pomodoroSessions.id,
        userId: pomodoroSessions.userId,
        taskId: pomodoroSessions.taskId,
        durationMinutes: pomodoroSessions.durationMinutes,
        actualSeconds: pomodoroSessions.actualSeconds,
        status: pomodoroSessions.status,
        wasCompleted: pomodoroSessions.wasCompleted,
      })
      .from(pomodoroSessions),
  )

const getSessionTimes = async (userId: string, id: string) => {
  const [times] = await withClaims(userId, (tx) =>
    tx
      .select({
        lastedSeconds: sql<number>`extract(epoch from ${pomodoroSessions.completedAt} - ${pomodoroSessions.startedAt})::int`,
        endedJustNow: sql<boolean>`${pomodoroSessions.completedAt} between now() - interval '1 minute' and now()`,
      })
      .from(pomodoroSessions)
      .where(eq(pomodoroSessions.id, id)),
  )
  return times
}

const buildSession = (
  values: Partial<FocusSessionInput> = {},
): FocusSessionInput => ({
  sessionId: crypto.randomUUID(),
  taskId: null,
  minutes: 25,
  actualSeconds: 1500,
  status: 'completed',
  ...values,
})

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

describe('recordFocusSession', () => {
  it('saves a completed session for the task and refreshes the page', async () => {
    const taskId = await insertTask(alice)
    const session = buildSession({ taskId })

    signInAs(alice)
    await recordFocusSession(session)

    expect(await getSessions(alice)).toEqual([
      {
        id: session.sessionId,
        userId: alice,
        taskId,
        durationMinutes: 25,
        actualSeconds: 1500,
        status: 'completed',
        wasCompleted: true,
      },
    ])
    expect(refresh).toHaveBeenCalledOnce()
  })

  it('saves an abandoned session without a task', async () => {
    signInAs(alice)
    await recordFocusSession(
      buildSession({ actualSeconds: 90, status: 'abandoned' }),
    )

    expect(await getSessions(alice)).toMatchObject([
      {
        taskId: null,
        actualSeconds: 90,
        status: 'abandoned',
        wasCompleted: false,
      },
    ])
  })

  it('takes the end from the server clock and derives the start', async () => {
    const session = buildSession({ actualSeconds: 1234 })

    signInAs(alice)
    await recordFocusSession(session)

    expect(await getSessionTimes(alice, session.sessionId)).toEqual({
      lastedSeconds: 1234,
      endedJustNow: true,
    })
  })

  it('keeps one row when the same session is recorded twice', async () => {
    const session = buildSession()

    signInAs(alice)
    await recordFocusSession(session)
    await recordFocusSession({ ...session, actualSeconds: 60 })

    expect(await getSessions(alice)).toMatchObject([
      { id: session.sessionId, actualSeconds: 1500 },
    ])
  })

  it('saves the session without a task when the task was deleted', async () => {
    const taskId = await insertTask(alice)
    await withClaims(alice, (tx) =>
      tx.delete(tasks).where(eq(tasks.id, taskId)),
    )

    signInAs(alice)
    await recordFocusSession(buildSession({ taskId }))

    expect(await getSessions(alice)).toMatchObject([{ taskId: null }])
  })

  it('keeps the recorded session when its task is deleted later', async () => {
    const taskId = await insertTask(alice)
    const session = buildSession({ taskId })
    signInAs(alice)
    await recordFocusSession(session)
    expect(await getSessions(alice)).toMatchObject([{ taskId }])

    await withClaims(alice, (tx) =>
      tx.delete(tasks).where(eq(tasks.id, taskId)),
    )

    expect(await getSessions(alice)).toEqual([
      {
        id: session.sessionId,
        userId: alice,
        taskId: null,
        durationMinutes: 25,
        actualSeconds: 1500,
        status: 'completed',
        wasCompleted: true,
      },
    ])
  })

  it('does not link the session to a task of another user', async () => {
    const taskId = await insertTask(alice)

    signInAs(bob)
    await recordFocusSession(buildSession({ taskId }))

    expect(await getSessions(bob)).toMatchObject([{ taskId: null }])
    expect(await getSessions(alice)).toEqual([])
  })

  it('rejects an invalid session and saves nothing', async () => {
    signInAs(alice)

    await expect(
      recordFocusSession(buildSession({ actualSeconds: 1501 })),
    ).rejects.toThrow('Invalid focus session')

    expect(await getSessions(alice)).toEqual([])
    expect(refresh).not.toHaveBeenCalled()
  })

  it('redirects a signed-out user', async () => {
    await expect(recordFocusSession(buildSession())).rejects.toThrow(
      'Redirected to',
    )

    expect(refresh).not.toHaveBeenCalled()
  })
})
