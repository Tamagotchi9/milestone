'use client'

import { startTransition, useOptimistic } from 'react'
import { setTaskCompleted } from '@/app/dashboard/tasks/actions'

// Done state of one task with an optimistic toggle: the checkbox flips at
// once, and the server value takes over when refresh() brings it back.
export const useTaskCompleted = (id: string, completed: boolean) => {
  const [optimisticCompleted, setOptimisticCompleted] = useOptimistic(completed)

  const setCompleted = (next: boolean) => {
    startTransition(async () => {
      setOptimisticCompleted(next)
      await setTaskCompleted(id, next)
    })
  }

  return [optimisticCompleted, setCompleted] as const
}
