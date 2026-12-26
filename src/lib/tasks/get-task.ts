import { tasks } from '@/db/schema'
import { withUserDb } from '@/db/with-user-db'
import { isUuid } from '@/lib/is-uuid'
import { eq, getTableColumns } from 'drizzle-orm'
import { completedPomodoros } from '@/lib/pomodoro/completed-pomodoros'
import { notFound } from 'next/navigation'

export const getTask = async (id: string) => {
  if (!isUuid(id)) {
    notFound()
  }
  const [task] = await withUserDb((tx) =>
    tx
      .select({ ...getTableColumns(tasks), pomodoros: completedPomodoros })
      .from(tasks)
      .where(eq(tasks.id, id)),
  )
  if (!task) {
    notFound()
  }
  return task
}
