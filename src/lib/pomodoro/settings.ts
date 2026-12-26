import type { PomodoroSettings } from '@/types/pomodoro'

export const DEFAULT_SETTINGS: PomodoroSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 20,
  sessionsPerCycle: 4,
}

export const SETTINGS_LIMITS: Record<
  keyof PomodoroSettings,
  { min: number; max: number }
> = {
  focusMinutes: { min: 1, max: 90 },
  shortBreakMinutes: { min: 1, max: 30 },
  longBreakMinutes: { min: 1, max: 60 },
  sessionsPerCycle: { min: 1, max: 8 },
}

const SETTINGS_KEYS = Object.keys(
  DEFAULT_SETTINGS,
) as (keyof PomodoroSettings)[]

const isInLimits = (key: keyof PomodoroSettings, value: unknown) => {
  const { min, max } = SETTINGS_LIMITS[key]
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  )
}

export const parseSettings = (raw: unknown): PomodoroSettings => {
  if (typeof raw !== 'object' || raw === null) return DEFAULT_SETTINGS
  const record = raw as Record<string, unknown>
  return Object.fromEntries(
    SETTINGS_KEYS.map((key) => [
      key,
      isInLimits(key, record[key]) ? record[key] : DEFAULT_SETTINGS[key],
    ]),
  ) as PomodoroSettings
}
