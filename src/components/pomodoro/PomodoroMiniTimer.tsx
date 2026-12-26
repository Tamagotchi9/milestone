'use client'

import Link from 'next/link'
import { PauseIcon, PlayIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePomodoro } from '@/hooks/use-pomodoro'
import { formatCountdown } from '@/lib/pomodoro/format-countdown'
import { PHASE_EMOJI, PHASE_LABELS } from '@/lib/pomodoro/labels'
import { pomodoroActions } from '@/lib/pomodoro/store'

const PomodoroMiniTimer = () => {
  const { hydrated, state, phase, remainingMs } = usePomodoro()
  const untouched =
    state.status === 'idle' && state.phaseIndex === 0 && state.task === null
  if (!hydrated || untouched) return null

  const running = state.status === 'running'

  return (
    <div className="ml-auto flex items-center gap-1">
      <Link
        href="/dashboard/pomidoro"
        aria-label={`${PHASE_LABELS[phase.kind]}: ${formatCountdown(remainingMs)} left`}
        className="flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-sm tabular-nums transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span aria-hidden>{PHASE_EMOJI[phase.kind]}</span>
        {formatCountdown(remainingMs)}
      </Link>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={running ? 'Pause timer' : 'Start timer'}
        onClick={running ? pomodoroActions.pause : pomodoroActions.start}
      >
        {running ? <PauseIcon /> : <PlayIcon />}
      </Button>
    </div>
  )
}

export default PomodoroMiniTimer
