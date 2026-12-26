import { recordFocusSession } from '@/app/dashboard/pomidoro/actions'
import * as cycle from '@/lib/pomodoro/cycle'
import { playChime, primeChime } from '@/lib/pomodoro/chime'
import { PHASE_LABELS } from '@/lib/pomodoro/labels'
import {
  requestNotificationPermission,
  showNotification,
} from '@/lib/pomodoro/notify'
import { parseStoredState } from '@/lib/pomodoro/parse-stored-state'
import { DEFAULT_SETTINGS, parseSettings } from '@/lib/pomodoro/settings'
import type {
  FinishedFocus,
  FocusTask,
  PhaseTransition,
  PomodoroSettings,
  PomodoroState,
} from '@/types/pomodoro'

export const STATE_KEY = 'milestone.pomodoro.state.v1'
export const SETTINGS_KEY = 'milestone.pomodoro.settings.v1'

export type PomodoroSnapshot = {
  hydrated: boolean
  now: number
  settings: PomodoroSettings
  state: PomodoroState
  finishedFocus: FinishedFocus | null
}

const serverSnapshot: PomodoroSnapshot = {
  hydrated: false,
  now: 0,
  settings: DEFAULT_SETTINGS,
  state: cycle.initialState(DEFAULT_SETTINGS),
  finishedFocus: null,
}

let snapshot: PomodoroSnapshot | null = null
const listeners = new Set<() => void>()

const readJson = (key: string): unknown => {
  try {
    const value = localStorage.getItem(key)
    return value === null ? null : JSON.parse(value)
  } catch {
    return null
  }
}

const writeJson = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

const load = (finishedFocus: FinishedFocus | null): PomodoroSnapshot => {
  const settings = parseSettings(readJson(SETTINGS_KEY))
  const phaseCount = cycle.buildPhases(settings).length
  const state =
    parseStoredState(readJson(STATE_KEY), phaseCount) ??
    cycle.initialState(settings)
  return { hydrated: true, now: Date.now(), settings, state, finishedFocus }
}

const current = () => (snapshot ??= load(null))

const notify = () => {
  for (const listener of listeners) listener()
}

const commit = (next: Partial<PomodoroSnapshot>) => {
  const previous = current()
  snapshot = { ...previous, ...next }
  if (next.state && next.state !== previous.state) {
    writeJson(STATE_KEY, next.state)
  }
  if (next.settings && next.settings !== previous.settings) {
    writeJson(SETTINGS_KEY, next.settings)
  }
  notify()
}

const onStorage = (event: StorageEvent) => {
  if (event.key !== STATE_KEY && event.key !== SETTINGS_KEY) return
  snapshot = load(snapshot?.finishedFocus ?? null)
  notify()
}

export const subscribe = (listener: () => void) => {
  listeners.add(listener)
  if (listeners.size === 1) window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener('storage', onStorage)
  }
}

export const getSnapshot = current

export const getServerSnapshot = () => serverSnapshot

const record = (finished: FinishedFocus) => {
  recordFocusSession({
    sessionId: finished.sessionId,
    taskId: finished.task?.id ?? null,
    minutes: finished.minutes,
    actualSeconds: finished.actualSeconds,
    status: finished.status,
  }).catch((error: unknown) => {
    console.error('Failed to record the focus session', error)
  })
}

const announce = (settings: PomodoroSettings, state: PomodoroState) => {
  const next = cycle.buildPhases(settings)[state.phaseIndex]
  playChime()
  showNotification(
    `${PHASE_LABELS[next.kind]} is next`,
    `${next.minutes} min · press start when you are ready`,
  )
}

const applyTransition = ({ state, finished }: PhaseTransition, now: number) => {
  if (finished) record(finished)
  const finishedFocus =
    finished?.status === 'completed' && finished.task
      ? finished
      : current().finishedFocus
  commit({ state, now, finishedFocus })
}

const tick = () => {
  const now = Date.now()
  const { state, settings } = current()
  if (state.status !== 'running') return
  if (!cycle.isDue(state, now)) {
    commit({ now })
    return
  }
  const transition = cycle.finishPhase(state, settings, now)
  applyTransition(transition, now)
  announce(settings, transition.state)
}

const start = () => {
  primeChime()
  requestNotificationPermission()
  const now = Date.now()
  const { state, settings, finishedFocus } = current()
  const startsFocus =
    cycle.buildPhases(settings)[state.phaseIndex].kind === 'focus'
  commit({
    state: cycle.start(state, now, crypto.randomUUID()),
    now,
    finishedFocus: startsFocus ? null : finishedFocus,
  })
}

const pause = () => {
  const now = Date.now()
  commit({ state: cycle.pause(current().state, now), now })
}

const skip = () => {
  const now = Date.now()
  const { state, settings } = current()
  applyTransition(cycle.skipPhase(state, settings, now), now)
}

const reset = () => {
  const now = Date.now()
  const { state, settings } = current()
  applyTransition(cycle.resetCycle(state, settings, now), now)
}

const setTask = (task: FocusTask | null) => {
  commit({ state: cycle.setTask(current().state, task) })
}

const unlinkTask = (taskId: string) => {
  if (current().state.task?.id === taskId) setTask(null)
}

const startFocusOn = (task: FocusTask) => {
  setTask(task)
  const { state, settings } = current()
  const phase = cycle.buildPhases(settings)[state.phaseIndex]
  if (phase.kind === 'focus' && state.status === 'idle') start()
}

const updateSettings = (settings: PomodoroSettings) => {
  commit({ settings, state: cycle.applySettings(current().state, settings) })
}

const dismissFinishedFocus = () => {
  commit({ finishedFocus: null })
}

export const pomodoroActions = {
  tick,
  start,
  pause,
  skip,
  reset,
  setTask,
  unlinkTask,
  startFocusOn,
  updateSettings,
  dismissFinishedFocus,
}
