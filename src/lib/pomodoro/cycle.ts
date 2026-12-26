import type {
  Phase,
  PomodoroSettings,
  PomodoroState,
  PhaseTransition,
  FinishedFocus,
  FocusSessionStatus,
  FocusTask,
} from '@/types/pomodoro'

const isFocusIndex = (i: number) => i % 2 === 0

export const buildPhases = (s: PomodoroSettings): Phase[] => {
  const focus = { kind: 'focus', minutes: s.focusMinutes } satisfies Phase
  const shortBreak = {
    kind: 'shortBreak',
    minutes: s.shortBreakMinutes,
  } satisfies Phase
  const longBreak = {
    kind: 'longBreak',
    minutes: s.longBreakMinutes,
  } satisfies Phase

  const phases = []
  for (let i = 1; i <= s.sessionsPerCycle; i++) {
    if (i === s.sessionsPerCycle) {
      phases.push(focus, longBreak)
    } else {
      phases.push(focus, shortBreak)
    }
  }

  return phases
}

const MINUTE_MS = 60_000

const phaseDurationMs = (s: PomodoroSettings, index: number) =>
  buildPhases(s)[index].minutes * MINUTE_MS

export const initialState = (s: PomodoroSettings): PomodoroState => ({
  phaseIndex: 0,
  status: 'idle',
  endsAt: null,
  remainingMs: phaseDurationMs(s, 0),
  sessionId: null,
  elapsedMs: 0,
  task: null,
})

export const remainingMs = (st: PomodoroState, now: number): number =>
  st.status === 'running' && st.endsAt !== null
    ? Math.max(0, st.endsAt - now)
    : st.remainingMs
export const isDue = (st: PomodoroState, now: number): boolean =>
  st.endsAt !== null && now >= st.endsAt

export const start = (
  st: PomodoroState,
  now: number,
  newId: string,
): PomodoroState => {
  if (st.status === 'running') return st

  return {
    ...st,
    status: 'running',
    endsAt: now + st.remainingMs,
    sessionId: isFocusIndex(st.phaseIndex) ? (st.sessionId ?? newId) : null,
  }
}

export const pause = (st: PomodoroState, now: number): PomodoroState => {
  if (st.status !== 'running') return st

  const leftMs = remainingMs(st, now)
  const segmentMs = st.remainingMs - leftMs

  return {
    ...st,
    status: 'paused',
    endsAt: null,
    remainingMs: leftMs,
    elapsedMs: st.elapsedMs + segmentMs,
  }
}

const focusedSeconds = (st: PomodoroState, now: number) =>
  Math.floor(pause(st, now).elapsedMs / 1000)

const focusReport = (
  st: PomodoroState,
  s: PomodoroSettings,
  now: number,
  status: FocusSessionStatus,
): FinishedFocus | null => {
  if (!st.sessionId) return null
  return {
    sessionId: st.sessionId,
    task: st.task,
    minutes: Math.round((st.elapsedMs + st.remainingMs) / MINUTE_MS),
    actualSeconds: focusedSeconds(st, now),
    status,
  }
}

const idleAt = (
  st: PomodoroState,
  s: PomodoroSettings,
  index: number,
): PomodoroState => ({
  phaseIndex: index,
  status: 'idle',
  endsAt: null,
  remainingMs: phaseDurationMs(s, index),
  sessionId: null,
  elapsedMs: 0,
  task: st.task,
})

const nextPhaseIndex = (st: PomodoroState, s: PomodoroSettings) =>
  (st.phaseIndex + 1) % buildPhases(s).length

export const finishPhase = (
  st: PomodoroState,
  s: PomodoroSettings,
  now: number,
): PhaseTransition => {
  const nextState = idleAt(st, s, nextPhaseIndex(st, s))

  return {
    state: nextState,
    finished: isFocusIndex(st.phaseIndex)
      ? focusReport(st, s, now, 'completed')
      : null,
  }
}

const atLeastAMinute = (st: PomodoroState, now: number) =>
  focusedSeconds(st, now) >= 60

export const skipPhase = (
  st: PomodoroState,
  s: PomodoroSettings,
  now: number,
): PhaseTransition => {
  const nextState = idleAt(st, s, nextPhaseIndex(st, s))

  return {
    state: nextState,
    finished:
      isFocusIndex(st.phaseIndex) && atLeastAMinute(st, now)
        ? focusReport(st, s, now, 'abandoned')
        : null,
  }
}

export const resetCycle = (
  st: PomodoroState,
  s: PomodoroSettings,
  now: number,
): PhaseTransition => {
  return {
    state: idleAt(st, s, 0),
    finished:
      isFocusIndex(st.phaseIndex) && atLeastAMinute(st, now)
        ? focusReport(st, s, now, 'abandoned')
        : null,
  }
}

export const setTask = (
  st: PomodoroState,
  task: FocusTask | null,
): PomodoroState => {
  return {
    ...st,
    task,
  }
}

export const applySettings = (
  st: PomodoroState,
  s: PomodoroSettings,
): PomodoroState => {
  if (st.phaseIndex >= buildPhases(s).length) return idleAt(st, s, 0)
  if (st.status !== 'idle') return st
  return idleAt(st, s, st.phaseIndex)
}
