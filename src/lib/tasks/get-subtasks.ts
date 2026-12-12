import { tasks } from '@/db/schema'
import { withUserDb } from '@/db/with-user-db'
import { isUuid } from '@/lib/is-uuid'
import { asc, eq } from 'drizzle-orm'

export const getSubtasks = async (parentId: string) => {
  if (!isUuid(parentId)) return []
  return withUserDb((tx) =>
    tx
      .select({
        id: tasks.id,
        title: tasks.title,
        completedAt: tasks.completedAt,
      })
      .from(tasks)
      .where(eq(tasks.parentTaskId, parentId))
      .orderBy(asc(tasks.createdAt)),
  )
}

export type Subtask = Awaited<ReturnType<typeof getSubtasks>>[number]
