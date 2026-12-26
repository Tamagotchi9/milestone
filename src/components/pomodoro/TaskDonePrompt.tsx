'use client'

import { useState, useTransition } from 'react'
import { XIcon } from 'lucide-react'
import { setTaskCompleted } from '@/app/dashboard/tasks/actions'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { usePomodoro } from '@/hooks/use-pomodoro'
import { pomodoroActions } from '@/lib/pomodoro/store'
import type { FocusTask } from '@/types/pomodoro'

const TaskDoneCheck = ({ task }: { task: FocusTask }) => {
  const [isPending, startTransition] = useTransition()
  const [done, setDone] = useState(false)
  const checkboxId = `focus-task-done-${task.id}`

  const markDone = () =>
    startTransition(async () => {
      await setTaskCompleted(task.id, true)
      setDone(true)
      pomodoroActions.unlinkTask(task.id)
    })

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Checkbox
        id={checkboxId}
        checked={done || isPending}
        disabled={done || isPending}
        onCheckedChange={(checked) => checked === true && markDone()}
        className="size-5 rounded-full bg-background [&_svg]:size-3.5"
      />
      <Label htmlFor={checkboxId} className="min-w-0 font-normal">
        <span className="truncate">
          {done ? 'Done: ' : 'Finished '}
          <span className="font-medium">{task.title}</span>
          {done ? '' : '?'}
        </span>
      </Label>
    </div>
  )
}

const TaskDonePrompt = () => {
  const { finishedFocus } = usePomodoro()
  if (!finishedFocus?.task) return null

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-2 rounded-xl border px-4 py-3"
    >
      <TaskDoneCheck key={finishedFocus.sessionId} task={finishedFocus.task} />
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Dismiss"
        onClick={pomodoroActions.dismissFinishedFocus}
      >
        <XIcon />
      </Button>
    </div>
  )
}

export default TaskDonePrompt
