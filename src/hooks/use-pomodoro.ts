'use client'

import { useSyncExternalStore } from 'react'
import { buildPhases, remainingMs } from '@/lib/pomodoro/cycle'
import { getServerSnapshot, getSnapshot, subscribe } from '@/lib/pomodoro/store'

export const usePomodoro = () => {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  )
  const phases = buildPhases(snapshot.settings)

  return {
    ...snapshot,
    phases,
    phase: phases[snapshot.state.phaseIndex],
    remainingMs: remainingMs(snapshot.state, snapshot.now),
  }
}
