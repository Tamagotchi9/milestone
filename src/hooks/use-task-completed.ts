'use client'

import { startTransition, useOptimistic } from 'react'
import { setTaskCompleted } from '@/app/dashboard/tasks/actions'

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
