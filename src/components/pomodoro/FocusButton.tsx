'use client'

import { cn } from 'cn'
import { TimerIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePomodoro } from '@/hooks/use-pomodoro'
import { pomodoroActions } from '@/lib/pomodoro/store'
import type { FocusTask } from '@/types/pomodoro'

interface FocusButtonProps {
  task: FocusTask
  className?: string
}

const FocusButton = ({ task, className }: FocusButtonProps) => {
  const { state } = usePomodoro()
  const active = state.task?.id === task.id

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`Focus on ${task.title}`}
      aria-pressed={active}
      title={active ? 'In focus' : 'Focus on this task'}
      onClick={() => pomodoroActions.startFocusOn(task)}
      className={cn(
        active ? 'text-primary' : 'text-muted-foreground',
        className,
      )}
    >
      <TimerIcon />
    </Button>
  )
}

export default FocusButton
