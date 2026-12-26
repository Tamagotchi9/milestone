import { recordFocusSession } from '@/app/dashboard/pomidoro/actions'
import { getSnapshot, pomodoroActions } from '@/lib/pomodoro/store'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/app/dashboard/pomidoro/actions', () => ({
  recordFocusSession: vi.fn(() => Promise.resolve()),
}))

const MINUTE_MS = 60_000

const bankTask = {
  id: 'cd9c54e5-1b6f-4c4e-9a3e-2f1d8b7a6c50',
  title: 'Call the bank',
}
const milkTask = {
  id: '27726ae4-3c1d-4b8e-9f2a-6d5e4c3b2a10',
  title: 'Buy milk',
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-12T09:00:00Z') })
  pomodoroActions.reset()
  pomodoroActions.setTask(null)
  vi.clearAllMocks()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('pomodoro store', () => {
  it('records the whole session for the task selected when it ends', () => {
    pomodoroActions.startFocusOn(bankTask)
    const { sessionId } = getSnapshot().state
    vi.advanceTimersByTime(20 * MINUTE_MS)
    pomodoroActions.startFocusOn(milkTask)
    vi.advanceTimersByTime(5 * MINUTE_MS)

    pomodoroActions.tick()

    expect(recordFocusSession).toHaveBeenCalledExactlyOnceWith({
      sessionId,
      taskId: milkTask.id,
      minutes: 25,
      actualSeconds: 25 * 60,
      status: 'completed',
    })
  })
})
