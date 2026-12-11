'use client'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Task } from '@/db/types'
import { startTransition, useOptimistic } from 'react'
import { TASK_STATUS_LABEL } from '@/lib/tasks/labels'
import { updateTaskStatus } from '@/app/dashboard/tasks/actions'
import { Badge } from '@/components/ui/badge'
import { isTaskStatus } from '@/lib/tasks/is-task-status'
import { ChevronDownIcon } from 'lucide-react'

export interface TaskStatusMenuProps {
  id: string
  status: Task['status']
}

const TaskStatusMenu = ({ id, status }: TaskStatusMenuProps) => {
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(status)

  const handleStatusChange = (nextStatus: string) => {
    // Radix calls onValueChange for the checked item too; skip a no-op update.
    if (!isTaskStatus(nextStatus) || nextStatus === optimisticStatus) return
    startTransition(async () => {
      setOptimisticStatus(nextStatus)
      await updateTaskStatus(id, nextStatus)
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Badge asChild variant="outline" className="cursor-pointer gap-1.5">
          <button
            type="button"
            aria-label={`Status: ${TASK_STATUS_LABEL[optimisticStatus]}. Change status`}
          >
            {TASK_STATUS_LABEL[optimisticStatus]}
            {/* Radix sets data-state on the trigger, which is this badge */}
            <ChevronDownIcon className="transition-transform duration-200 group-data-[state=open]/badge:rotate-180 motion-reduce:transition-none" />
          </button>
        </Badge>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuRadioGroup
          value={optimisticStatus}
          onValueChange={handleStatusChange}
        >
          {Object.entries(TASK_STATUS_LABEL).map(([value, label]) => (
            <DropdownMenuRadioItem key={value} value={value}>
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default TaskStatusMenu
