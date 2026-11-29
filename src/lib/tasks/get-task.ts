import { tasks } from '@/db/schema'
import { withUserDb } from '@/db/with-user-db'
import { isUuid } from '@/lib/is-uuid'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'

export const getTask = async (id: string) => {
  if (!isUuid(id)) {
    notFound()
  }
  const [task] = await withUserDb((tx) =>
    tx.select().from(tasks).where(eq(tasks.id, id)),
  )
  if (!task) {
    notFound()
  }
  return task
}
