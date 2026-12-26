'use client'

import { Label } from '@/components/ui/label'
import { usePomodoro } from '@/hooks/use-pomodoro'
import { pomodoroActions } from '@/lib/pomodoro/store'
import type { FocusTask } from '@/types/pomodoro'

interface FocusTaskPickerProps {
  tasks: FocusTask[]
}

const NO_TASK = ''

const FocusTaskPicker = ({ tasks }: FocusTaskPickerProps) => {
  const { state } = usePomodoro()
  const options =
    state.task && !tasks.some((task) => task.id === state.task?.id)
      ? [state.task, ...tasks]
      : tasks

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="focus-task">Task</Label>
      <select
        id="focus-task"
        value={state.task?.id ?? NO_TASK}
        onChange={(event) =>
          pomodoroActions.setTask(
            options.find((task) => task.id === event.target.value) ?? null,
          )
        }
        className="h-9 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      >
        <option value={NO_TASK}>No task</option>
        {options.map((task) => (
          <option key={task.id} value={task.id}>
            {task.title}
          </option>
        ))}
      </select>
    </div>
  )
}

export default FocusTaskPicker
