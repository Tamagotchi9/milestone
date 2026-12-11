import type { Task } from '@/db/types'
import { TASK_STATUS_LABEL } from '@/lib/tasks/labels'

export const isTaskStatus = (value: unknown): value is Task['status'] =>
  Object.keys(TASK_STATUS_LABEL).some((status) => status === value)
