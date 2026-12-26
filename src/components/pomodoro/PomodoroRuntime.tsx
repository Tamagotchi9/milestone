'use client'

import { useEffect, useRef } from 'react'
import { usePomodoro } from '@/hooks/use-pomodoro'
import { formatCountdown } from '@/lib/pomodoro/format-countdown'
import { PHASE_EMOJI } from '@/lib/pomodoro/labels'
import { pomodoroActions } from '@/lib/pomodoro/store'

const TICK_MS = 250

const useCountdownTitle = (prefix: string | null) => {
  const baseTitle = useRef<string | null>(null)

  useEffect(() => {
    if (prefix === null) {
      if (baseTitle.current !== null) document.title = baseTitle.current
      baseTitle.current = null
      return
    }
    baseTitle.current ??= document.title
    document.title = `${prefix} · ${baseTitle.current}`
  }, [prefix])
}

const PomodoroRuntime = () => {
  const { hydrated, state, phase, remainingMs } = usePomodoro()
  const active = hydrated && state.status !== 'idle'

  useEffect(() => {
    if (state.status !== 'running') return
    pomodoroActions.tick()
    const interval = setInterval(pomodoroActions.tick, TICK_MS)
    return () => clearInterval(interval)
  }, [state.status])

  useCountdownTitle(
    active
      ? `${PHASE_EMOJI[phase.kind]} ${formatCountdown(remainingMs)}`
      : null,
  )

  return null
}

export default PomodoroRuntime
