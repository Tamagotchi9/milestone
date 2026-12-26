import { isUuid } from '@/lib/is-uuid'
import type { FocusTask, PomodoroState, PomodoroStatus } from '@/types/pomodoro'

const isStatus = (value: unknown): value is PomodoroStatus =>
  value === 'idle' || value === 'running' || value === 'paused'

const isNonNegative = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

const parseTask = (value: unknown): FocusTask | null | undefined => {
  if (value === null) return null
  if (typeof value !== 'object') return undefined
  const { id, title } = value as Record<string, unknown>
  if (!isUuid(id) || typeof title !== 'string') return undefined
  return { id, title }
}

export const parseStoredState = (
  raw: unknown,
  phaseCount: number,
): PomodoroState | null => {
  if (typeof raw !== 'object' || raw === null) return null
  const {
    phaseIndex,
    status,
    endsAt,
    remainingMs,
    sessionId,
    elapsedMs,
    task,
  } = raw as Record<string, unknown>
  const parsedTask = parseTask(task)

  if (
    typeof phaseIndex !== 'number' ||
    !Number.isInteger(phaseIndex) ||
    phaseIndex < 0 ||
    phaseIndex >= phaseCount
  )
    return null
  if (!isStatus(status)) return null
  if (status === 'running' ? !isNonNegative(endsAt) : endsAt !== null)
    return null
  if (!isNonNegative(remainingMs) || !isNonNegative(elapsedMs)) return null
  if (sessionId !== null && !isUuid(sessionId)) return null
  if (parsedTask === undefined) return null

  return {
    phaseIndex,
    status,
    endsAt: endsAt as number | null,
    remainingMs,
    sessionId,
    elapsedMs,
    task: parsedTask,
  }
}
