export type PomodoroSettings = {
  focusMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  sessionsPerCycle: number
}

export type PhaseKind = 'focus' | 'shortBreak' | 'longBreak'

export type Phase = { kind: PhaseKind; minutes: number }

export type FocusTask = { id: string; title: string }

export type PomodoroStatus = 'idle' | 'running' | 'paused'

export type PomodoroState = {
  phaseIndex: number
  status: PomodoroStatus
  endsAt: number | null
  remainingMs: number
  sessionId: string | null
  elapsedMs: number
  task: FocusTask | null
}

export type FocusSessionStatus = 'completed' | 'abandoned'

export type FinishedFocus = {
  sessionId: string
  task: FocusTask | null
  minutes: number
  actualSeconds: number
  status: FocusSessionStatus
}

export type PhaseTransition = {
  state: PomodoroState
  finished: FinishedFocus | null
}
