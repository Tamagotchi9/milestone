import { isUuid } from '@/lib/is-uuid'
import { SETTINGS_LIMITS } from '@/lib/pomodoro/settings'
import type { FocusSessionStatus } from '@/types/pomodoro'

export type FocusSessionInput = {
  sessionId: string
  taskId: string | null
  minutes: number
  actualSeconds: number
  status: FocusSessionStatus
}

const isFocusSessionStatus = (value: unknown): value is FocusSessionStatus =>
  value === 'completed' || value === 'abandoned'

const isIntegerBetween = (value: unknown, min: number, max: number) =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= min &&
  value <= max

export const parseFocusSession = (input: unknown): FocusSessionInput | null => {
  if (typeof input !== 'object' || input === null) return null
  const { sessionId, taskId, minutes, actualSeconds, status } = input as Record<
    string,
    unknown
  >
  const { min, max } = SETTINGS_LIMITS.focusMinutes

  if (!isUuid(sessionId)) return null
  if (taskId !== null && !isUuid(taskId)) return null
  if (!isIntegerBetween(minutes, min, max)) return null
  if (!isIntegerBetween(actualSeconds, 0, (minutes as number) * 60)) return null
  if (!isFocusSessionStatus(status)) return null

  return {
    sessionId,
    taskId,
    minutes: minutes as number,
    actualSeconds: actualSeconds as number,
    status,
  }
}
