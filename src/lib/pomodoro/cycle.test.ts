import {
  applySettings,
  buildPhases,
  finishPhase,
  initialState,
  isDue,
  pause,
  remainingMs,
  resetCycle,
  setTask,
  skipPhase,
  start,
} from '@/lib/pomodoro/cycle'
import { DEFAULT_SETTINGS } from '@/lib/pomodoro/settings'
import { type PomodoroState, type Phase } from '@/types/pomodoro'
import { describe, expect, it } from 'vitest'

describe('cycle', () => {
  describe('buildPhases', () => {
    it('builds phases from the given settings', () => {
      const phases = buildPhases({
        focusMinutes: 15,
        shortBreakMinutes: 5,
        longBreakMinutes: 10,
        sessionsPerCycle: 2,
      })

      expect(phases).toEqual([
        { kind: 'focus', minutes: 15 },
        { kind: 'shortBreak', minutes: 5 },
        { kind: 'focus', minutes: 15 },
        { kind: 'longBreak', minutes: 10 },
      ])
    })
    it('alternates focus and short breaks and ends with a long break', () => {
      const phases = buildPhases(DEFAULT_SETTINGS)

      expect(phases.map((p: Phase) => p.kind)).toEqual([
        'focus',
        'shortBreak',
        'focus',
        'shortBreak',
        'focus',
        'shortBreak',
        'focus',
        'longBreak',
      ])
    })
    it('returns only focus and long break when sessionsPerCycle is 1', () => {
      const phases = buildPhases({
        ...DEFAULT_SETTINGS,
        sessionsPerCycle: 1,
      })

      expect(phases).toEqual([
        { kind: 'focus', minutes: DEFAULT_SETTINGS.focusMinutes },
        { kind: 'longBreak', minutes: DEFAULT_SETTINGS.longBreakMinutes },
      ])
    })
  })

  describe('initialState', () => {
    it('starts idle on the first focus phase with its full duration', () => {
      const result = initialState(DEFAULT_SETTINGS)

      expect(result).toEqual({
        phaseIndex: 0,
        status: 'idle',
        endsAt: null,
        remainingMs: 1_500_000,
        sessionId: null,
        elapsedMs: 0,
        task: null,
      })
    })
    it('starts idle on the first focus phase with its custom duration', () => {
      const result = initialState({ ...DEFAULT_SETTINGS, focusMinutes: 50 })

      expect(result).toEqual({
        phaseIndex: 0,
        status: 'idle',
        endsAt: null,
        remainingMs: 3_000_000,
        sessionId: null,
        elapsedMs: 0,
        task: null,
      })
    })
  })

  const NOW = 1_000_000
  const minutes = (n: number) => n * 60_000

  const at1200 = NOW
  const at1210 = NOW + minutes(10)
  const at1225 = NOW + minutes(25)
  const at1230 = NOW + minutes(30)
  const at1245 = NOW + minutes(45)

  const runningState = (msLeft: number): PomodoroState => ({
    ...initialState(DEFAULT_SETTINGS),
    status: 'running',
    endsAt: NOW + msLeft,
  })

  describe('remainingMs', () => {
    it('returns time left until endsAt while running', () => {
      expect(remainingMs(runningState(minutes(15)), NOW)).toBe(900_000)
    })
    it('returns remaining time while idle', () => {
      expect(remainingMs(initialState(DEFAULT_SETTINGS), NOW)).toBe(1_500_000)
    })
    it('returns remaining time while paused', () => {
      const state = initialState(DEFAULT_SETTINGS)
      const pausedState: PomodoroState = {
        ...state,
        status: 'paused',
        remainingMs: 600_000,
      }

      expect(remainingMs(pausedState, NOW)).toBe(600_000)
    })
    it('returns 0 if endsAt has passed current time', () => {
      expect(remainingMs(runningState(-minutes(1)), NOW)).toBe(0)
    })
  })

  describe('isDue', () => {
    it('returns true if current time has passed phase endsAt', () => {
      expect(isDue(runningState(-minutes(1)), NOW)).toBe(true)
    })
    it('returns true if current time equals endsAt', () => {
      expect(isDue(runningState(minutes(0)), NOW)).toBe(true)
    })
    it('returns false if current time is less than endsAt', () => {
      expect(isDue(runningState(minutes(3)), NOW)).toBe(false)
    })
    it('returns false if current status is idle', () => {
      expect(isDue(initialState(DEFAULT_SETTINGS), NOW)).toBe(false)
    })
  })

  describe('start', () => {
    it('starts running from idle and takes the new session id', () => {
      const createdState = initialState(DEFAULT_SETTINGS)

      expect(start(createdState, NOW, 'new-id-0001')).toEqual({
        ...createdState,
        status: 'running',
        endsAt: NOW + minutes(25),
        sessionId: 'new-id-0001',
      })
    })
    it('resumes from the paused remaining time and keeps the session id', () => {
      const started = start(initialState(DEFAULT_SETTINGS), at1200, 'first-id')
      const paused = pause(started, at1210)
      const resumed = start(paused, at1230, 'new-id')

      expect(resumed.endsAt).toBe(at1245)
      expect(resumed.sessionId).toBe('first-id')
    })
    it('starts with session id null for break phases', () => {
      const breakPhase = start(
        {
          ...initialState(DEFAULT_SETTINGS),
          phaseIndex: 1,
          remainingMs: minutes(5),
        },
        NOW,
        'id',
      )

      expect(breakPhase.sessionId).toBeNull()
    })
    it('ignores start while already running', () => {
      const started = start(initialState(DEFAULT_SETTINGS), NOW, 'id')

      expect(start(started, NOW + minutes(1), 'id-2')).toBe(started)
    })
  })

  describe('pause', () => {
    it('pauses running session and updates remaining and elapsed time', () => {
      const at1220 = NOW + minutes(20)

      const started = start(initialState(DEFAULT_SETTINGS), at1200, 'id')
      const paused = pause(started, at1220)

      expect(paused.status).toBe('paused')
      expect(paused.remainingMs).toBe(minutes(5))
      expect(paused.elapsedMs).toBe(minutes(20))
      expect(paused.endsAt).toBeNull()
    })
    it('accumulates elapsed time across pause and resume', () => {
      const started = start(initialState(DEFAULT_SETTINGS), at1200, 'id')
      const paused = pause(started, at1210)
      const resumed = start(paused, at1230, 'id-123123')
      const paused2 = pause(resumed, at1245)

      expect(paused2.remainingMs).toBe(0)
      expect(paused2.elapsedMs).toBe(minutes(25))
      expect(paused2.endsAt).toBeNull()
    })
    it('ignores pause if not running', () => {
      const created = initialState(DEFAULT_SETTINGS)

      expect(pause(created, NOW)).toBe(created)
    })
  })
  const task = { id: 'task-1', title: 'Write tests' }
  describe('finishPhase', () => {
    it('finishes a focus with a completed report and moves to a short break', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )

      const afterFocus = finishPhase(started, DEFAULT_SETTINGS, at1225)

      expect(afterFocus.state).toEqual({
        phaseIndex: 1,
        status: 'idle',
        elapsedMs: 0,
        endsAt: null,
        remainingMs: minutes(5),
        task,
        sessionId: null,
      })
      expect(afterFocus.finished).toEqual({
        actualSeconds: 1500,
        status: 'completed',
        minutes: 25,
        task,
        sessionId: 'test-id',
      })
    })
    it('moves from a short break to the next focus without a report', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )
      const afterFocus = finishPhase(started, DEFAULT_SETTINGS, at1225)

      const at1226 = NOW + minutes(26)
      const startedBreak = start(afterFocus.state, at1226, 'break-id')
      const at1231 = NOW + minutes(31)
      const afterBreak = finishPhase(startedBreak, DEFAULT_SETTINGS, at1231)

      expect(afterBreak.state).toEqual({
        phaseIndex: 2,
        status: 'idle',
        elapsedMs: 0,
        endsAt: null,
        remainingMs: minutes(25),
        task,
        sessionId: null,
      })
      expect(afterBreak.finished).toBeNull()
    })
    it('wraps to the first phase after the long break and keeps the task', () => {
      const startedLastPhase = start(
        {
          ...initialState(DEFAULT_SETTINGS),
          task,
          phaseIndex: 7,
          remainingMs: minutes(20),
        },
        at1200,
        'test-id',
      )
      const afterLongBreak = finishPhase(
        startedLastPhase,
        DEFAULT_SETTINGS,
        NOW + minutes(20),
      )

      expect(afterLongBreak.state).toEqual({
        phaseIndex: 0,
        status: 'idle',
        elapsedMs: 0,
        endsAt: null,
        remainingMs: minutes(25),
        task,
        sessionId: null,
      })
      expect(afterLongBreak.finished).toBeNull()
    })
    it('excludes paused time from the actual time', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )
      const paused = pause(started, at1210)
      const resumed = start(paused, at1230, 'new-id')
      const afterFocus = finishPhase(resumed, DEFAULT_SETTINGS, at1245)

      expect(afterFocus.finished).toEqual({
        actualSeconds: 1500,
        status: 'completed',
        minutes: 25,
        task,
        sessionId: 'test-id',
      })
    })
    it('caps the actual time at the phase length when finished late', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )
      const at1425 = NOW + minutes(145)
      const afterFocus = finishPhase(started, DEFAULT_SETTINGS, at1425)

      expect(afterFocus.finished).toEqual({
        actualSeconds: 1500,
        status: 'completed',
        minutes: 25,
        task,
        sessionId: 'test-id',
      })
    })
  })
  describe('skipPhase', () => {
    it('returns no report when focus lasted under a minute', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )
      const result = skipPhase(started, DEFAULT_SETTINGS, at1200 + 59_000)

      expect(result.finished).toBeNull()
    })
    it('reports an abandoned focus after a minute or more', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )
      const result = skipPhase(started, DEFAULT_SETTINGS, at1200 + minutes(1))

      expect(result.finished).toEqual({
        actualSeconds: 60,
        minutes: 25,
        status: 'abandoned',
        task,
        sessionId: 'test-id',
      })
    })
    it('moves from a short break to the next focus without a report', () => {
      const shortBreakState = {
        ...initialState(DEFAULT_SETTINGS),
        phaseIndex: 1,
        remainingMs: minutes(5),
        task,
      }

      const started = start(shortBreakState, at1200, 'test-id')
      const result = skipPhase(started, DEFAULT_SETTINGS, at1200 + minutes(2))

      expect(result.state).toEqual({
        phaseIndex: 2,
        status: 'idle',
        elapsedMs: 0,
        endsAt: null,
        remainingMs: minutes(25),
        task,
        sessionId: null,
      })
      expect(result.finished).toBeNull()
    })
    it('wraps from the long break to the first focus and keeps the task', () => {
      const startedLastPhase = start(
        {
          ...initialState(DEFAULT_SETTINGS),
          task,
          phaseIndex: 7,
          remainingMs: minutes(20),
        },
        at1200,
        'test-id',
      )
      const result = skipPhase(startedLastPhase, DEFAULT_SETTINGS, at1210)

      expect(result.state).toEqual({
        phaseIndex: 0,
        status: 'idle',
        elapsedMs: 0,
        endsAt: null,
        remainingMs: minutes(25),
        task,
        sessionId: null,
      })
      expect(result.finished).toBeNull()
    })
    it('excludes paused time from actualSeconds', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )
      const paused = pause(started, at1210)
      const result = skipPhase(paused, DEFAULT_SETTINGS, at1200 + minutes(15))

      expect(result.finished).toEqual({
        actualSeconds: 600,
        minutes: 25,
        status: 'abandoned',
        task,
        sessionId: 'test-id',
      })
    })
    it('moves an idle focus to the short break without a report', () => {
      const idle = { ...initialState(DEFAULT_SETTINGS), task }
      const result = skipPhase(idle, DEFAULT_SETTINGS, at1210)

      expect(result.state).toEqual({
        phaseIndex: 1,
        status: 'idle',
        elapsedMs: 0,
        endsAt: null,
        remainingMs: minutes(5),
        task,
        sessionId: null,
      })
      expect(result.finished).toBeNull()
    })
  })
  describe('resetCycle', () => {
    it('returns no report when focus lasted under a minute', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )
      const result = resetCycle(started, DEFAULT_SETTINGS, at1200 + 59_000)

      expect(result.state).toEqual({ ...initialState(DEFAULT_SETTINGS), task })
      expect(result.finished).toBeNull()
    })
    it('reports an abandoned focus after a minute or more', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )
      const result = resetCycle(started, DEFAULT_SETTINGS, at1200 + minutes(1))

      expect(result.state).toEqual({ ...initialState(DEFAULT_SETTINGS), task })
      expect(result.finished).toEqual({
        actualSeconds: 60,
        minutes: 25,
        status: 'abandoned',
        task,
        sessionId: 'test-id',
      })
    })
    it('returns to the first focus without a report when resetting a break', () => {
      const started = start(
        {
          ...initialState(DEFAULT_SETTINGS),
          task,
          phaseIndex: 1,
          remainingMs: minutes(5),
        },
        at1200,
        'test-id',
      )
      const result = resetCycle(started, DEFAULT_SETTINGS, at1200 + minutes(3))

      expect(result.state).toEqual({ ...initialState(DEFAULT_SETTINGS), task })
      expect(result.finished).toBeNull()
    })
    it('reports a paused mid-cycle focus and returns to the first focus', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task, phaseIndex: 4 },
        at1200,
        'test-id',
      )
      const paused = pause(started, at1210)
      const result = resetCycle(paused, DEFAULT_SETTINGS, at1230)

      expect(result.state).toEqual({ ...initialState(DEFAULT_SETTINGS), task })
      expect(result.finished).toEqual({
        actualSeconds: 600,
        minutes: 25,
        status: 'abandoned',
        task,
        sessionId: 'test-id',
      })
    })
  })
  describe('setTask', () => {
    const newTask = { id: 'new-task-id', title: 'New task' }

    it('replaces the task while idle', () => {
      const idle = { ...initialState(DEFAULT_SETTINGS), task }

      expect(setTask(idle, newTask)).toEqual({ ...idle, task: newTask })
    })
    it('replaces the task without touching a running timer', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )

      expect(setTask(started, newTask)).toEqual({
        phaseIndex: 0,
        status: 'running',
        endsAt: at1225,
        remainingMs: minutes(25),
        sessionId: 'test-id',
        elapsedMs: 0,
        task: newTask,
      })
    })
    it('replaces the task without touching a paused timer', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )
      const paused = pause(started, at1210)

      expect(setTask(paused, newTask)).toEqual({
        phaseIndex: 0,
        status: 'paused',
        endsAt: null,
        remainingMs: minutes(15),
        sessionId: 'test-id',
        elapsedMs: minutes(10),
        task: newTask,
      })
    })
    it('clears the task', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )

      expect(setTask(started, null).task).toBeNull()
    })
  })
  describe('applySettings', () => {
    it('recalculates the remaining time of an idle phase', () => {
      const idle = { ...initialState(DEFAULT_SETTINGS), task }
      const result = applySettings(idle, {
        ...DEFAULT_SETTINGS,
        focusMinutes: 50,
      })

      expect(result.phaseIndex).toBe(0)
      expect(result.status).toBe('idle')
      expect(result.remainingMs).toBe(3_000_000)
      expect(result.task).toBe(task)
    })
    it('keeps a running phase unchanged', () => {
      const running = runningState(500_000)
      const result = applySettings(running, {
        ...DEFAULT_SETTINGS,
        focusMinutes: 50,
      })

      expect(result).toBe(running)
    })
    it('keeps a paused phase unchanged', () => {
      const running = runningState(minutes(20))
      const paused = pause(running, at1210)
      const result = applySettings(paused, {
        ...DEFAULT_SETTINGS,
        focusMinutes: 50,
      })

      expect(result).toBe(paused)
    })
    it('moves to the first focus when the current phase no longer exists', () => {
      const running = { ...runningState(minutes(20)), phaseIndex: 4, task }
      const result = applySettings(running, {
        ...DEFAULT_SETTINGS,
        sessionsPerCycle: 2,
      })

      expect(result).toEqual({
        phaseIndex: 0,
        remainingMs: 1_500_000,
        task,
        status: 'idle',
        endsAt: null,
        sessionId: null,
        elapsedMs: 0,
      })
    })
    it('keeps a running phase whose index still fits the new cycle', () => {
      const running = { ...runningState(minutes(20)), phaseIndex: 5, task }
      const result = applySettings(running, {
        ...DEFAULT_SETTINGS,
        sessionsPerCycle: 3,
      })

      expect(result).toBe(running)
    })
    it('reports the original focus length after settings change mid-focus', () => {
      const started = start(
        { ...initialState(DEFAULT_SETTINGS), task },
        at1200,
        'test-id',
      )
      const result = applySettings(started, {
        ...DEFAULT_SETTINGS,
        focusMinutes: 15,
      })
      const afterFocus = finishPhase(
        result,
        {
          ...DEFAULT_SETTINGS,
          focusMinutes: 15,
        },
        at1225,
      )

      expect(afterFocus.finished).toEqual({
        actualSeconds: 1500,
        minutes: 25,
        task,
        status: 'completed',
        sessionId: 'test-id',
      })
    })
  })
})
