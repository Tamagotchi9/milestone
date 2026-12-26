'use client'

import { cn } from 'cn'
import {
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  SkipForwardIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePomodoro } from '@/hooks/use-pomodoro'
import { formatCountdown } from '@/lib/pomodoro/format-countdown'
import { PHASE_EMOJI, PHASE_LABELS } from '@/lib/pomodoro/labels'
import { pomodoroActions } from '@/lib/pomodoro/store'

const PomodoroTimer = () => {
  const { state, phases, phase, remainingMs } = usePomodoro()
  const focusIndexes = phases.flatMap((p, index) =>
    p.kind === 'focus' ? [index] : [],
  )
  const primaryLabel =
    state.status === 'running'
      ? 'Pause'
      : state.status === 'paused'
        ? 'Resume'
        : 'Start'

  return (
    <section
      aria-label="Pomodoro timer"
      data-phase={phase.kind}
      className="flex flex-col items-center gap-6 rounded-2xl bg-muted/50 px-6 py-10"
    >
      <p className="text-sm font-medium text-muted-foreground">
        <span aria-hidden>{PHASE_EMOJI[phase.kind]} </span>
        {PHASE_LABELS[phase.kind]}
      </p>
      <p
        role="timer"
        aria-live="off"
        className="font-mono text-7xl font-semibold tracking-tight tabular-nums sm:text-8xl"
      >
        {formatCountdown(remainingMs)}
      </p>
      <ol aria-label="Focus sessions in this cycle" className="flex gap-2">
        {focusIndexes.map((index, position) => (
          <li
            key={index}
            aria-label={`Session ${position + 1}${index < state.phaseIndex ? ', done' : index === state.phaseIndex ? ', current' : ''}`}
            className={cn(
              'size-2.5 rounded-full bg-border',
              index < state.phaseIndex && 'bg-primary',
              index === state.phaseIndex && 'ring-2 ring-primary ring-offset-2',
            )}
          />
        ))}
      </ol>
      <p className="max-w-full truncate text-sm text-muted-foreground">
        {state.task ? (
          <>
            Working on{' '}
            <span className="font-medium text-foreground">
              {state.task.title}
            </span>
          </>
        ) : (
          'No task selected'
        )}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Reset cycle"
          title="Reset cycle"
          onClick={pomodoroActions.reset}
        >
          <RotateCcwIcon />
        </Button>
        <Button
          size="lg"
          className="min-w-32"
          onClick={
            state.status === 'running'
              ? pomodoroActions.pause
              : pomodoroActions.start
          }
        >
          {state.status === 'running' ? <PauseIcon /> : <PlayIcon />}
          {primaryLabel}
        </Button>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Skip to next phase"
          title="Skip to next phase"
          onClick={pomodoroActions.skip}
        >
          <SkipForwardIcon />
        </Button>
      </div>
    </section>
  )
}

export default PomodoroTimer
