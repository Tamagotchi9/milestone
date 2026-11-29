import { describe, it, afterAll, beforeEach, expect, vi } from 'vitest'
import {
  createTestUser,
  closeOwnerDb,
  deleteTestUsers,
} from '@/db/integration-fixtures'
import { withClaims } from '@/db/with-claims'
import { getTask } from '@/lib/tasks/get-task'
import { tasks } from '@/db/schema'
import { auth } from '@/lib/auth/server'

vi.mock('@/lib/auth/server', () => ({
  auth: { getSession: vi.fn() },
}))

// The real redirect() and notFound() throw internal Next.js errors. The mocks
// keep the throw, so getTask still stops there, with a message to assert on.
vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`Redirected to ${url}`)
  }),
  notFound: vi.fn(() => {
    throw new Error('Not found')
  }),
}))

type Session = Awaited<ReturnType<typeof auth.getSession>>

const signInAs = (userId: string) =>
  vi
    .mocked(auth.getSession)
    .mockResolvedValue({ data: { user: { id: userId } } } as Session)

const signOut = () =>
  vi.mocked(auth.getSession).mockResolvedValue({ data: null } as Session)

const insertTask = async (userId: string, title: string) => {
  const [task] = await withClaims(userId, (tx) =>
    tx.insert(tasks).values({ title }).returning({ id: tasks.id }),
  )
  return task
}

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

describe('getTask', () => {
  it('returns current user its own task', async () => {
    const task = await insertTask(alice, 'Alice task')

    signInAs(alice)

    const result = await getTask(task.id)

    expect(result).toMatchObject({ id: task.id, title: 'Alice task' })
  })

  it('throws not found for other user task', async () => {
    const task = await insertTask(bob, 'Bob task')

    signInAs(alice)

    await expect(getTask(task.id)).rejects.toThrow('Not found')
  })

  it('throws not found for a task that does not exist', async () => {
    signInAs(alice)

    await expect(getTask(crypto.randomUUID())).rejects.toThrow('Not found')
  })

  it('throws not found for incorrect task id without touching the database', async () => {
    signInAs(alice)

    await expect(getTask('abc')).rejects.toThrow('Not found')

    expect(auth.getSession).not.toHaveBeenCalled()
  })

  it('redirects a signed out user to sign in', async () => {
    const task = await insertTask(alice, 'Alice task')

    await expect(getTask(task.id)).rejects.toThrow(
      'Redirected to /auth/sign-in',
    )
  })
})
