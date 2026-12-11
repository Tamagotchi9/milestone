'use client'

import { updateTask } from '@/app/dashboard/tasks/actions'
import TaskForm from '@/components/tasks/TaskForm'
import { Button } from '@/components/ui/button'
import { Task } from '@/db/types'
import { useState } from 'react'

interface TaskEditableProps {
  task: Pick<Task, 'id' | 'title' | 'description'>
  children: React.ReactNode
}

const TaskEditable = ({ task, children }: TaskEditableProps) => {
  const [isEditMode, setIsEditMode] = useState(false)

  if (isEditMode) {
    return (
      <TaskForm
        initialValues={task}
        action={updateTask.bind(null, task.id)}
        formDescription="Update current task"
        submitText="Update"
        submitLoadingText="Updating..."
        onSuccess={() => setIsEditMode(false)}
        onCancel={() => setIsEditMode(false)}
      />
    )
  }
  return (
    <div>
      <div className="mb-5 flex w-full justify-end">
        <Button
          onClick={() => setIsEditMode(true)}
          aria-label={`Edit ${task.title}`}
        >
          Edit
        </Button>
      </div>
      {children}
    </div>
  )
}

export default TaskEditable
