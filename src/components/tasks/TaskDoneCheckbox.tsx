'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { useTaskCompleted } from '@/hooks/use-task-completed'

interface TaskDoneCheckboxProps {
  id: string
  completed: boolean
}

// The done toggle of the task sheet, with a visible label.
const TaskDoneCheckbox = ({ id, completed }: TaskDoneCheckboxProps) => {
  const [optimisticCompleted, setCompleted] = useTaskCompleted(id, completed)
  const checkboxId = `task-done-${id}`

  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id={checkboxId}
        checked={optimisticCompleted}
        onCheckedChange={(checked) => setCompleted(checked === true)}
        className="size-5 rounded-full [&_svg]:size-3.5"
      />
      <Label htmlFor={checkboxId}>Done</Label>
    </div>
  )
}

export default TaskDoneCheckbox
