import { tasks } from '@/db/schema'
import { withUserDb } from '@/db/with-user-db'
import { and, asc, eq, isNull, lt, or, sql } from 'drizzle-orm'

const appToday = sql<string>`public.app_today()`

// Today's plan: tasks planned for today, done or not, and tasks left undone
// on earlier days, which carry over until they are done. Open tasks first.
// Subtasks stay out: they live only in the sheet of their task.
export const getTodayTasks = () =>
  withUserDb(async (tx) => {
    // ::text: node-postgres turns a raw date into a JS Date in the server's
    // time zone, which could shift the day. A YYYY-MM-DD string cannot.
    const {
      rows: [{ today }],
    } = await tx.execute<{ today: string }>(
      sql`select public.app_today()::text as today`,
    )
    const todayTasks = await tx
      .select({
        id: tasks.id,
        title: tasks.title,
        priority: tasks.priority,
        completedAt: tasks.completedAt,
        carriedOver: sql<boolean>`${tasks.plannedFor} < ${appToday}`,
      })
      .from(tasks)
      .where(
        and(
          isNull(tasks.parentTaskId),
          or(
            eq(tasks.plannedFor, appToday),
            and(lt(tasks.plannedFor, appToday), isNull(tasks.completedAt)),
          ),
        ),
      )
      .orderBy(
        sql`${tasks.completedAt} is not null`,
        asc(tasks.plannedFor),
        asc(tasks.createdAt),
      )
    return { today, tasks: todayTasks }
  })

export type TodayTask = Awaited<
  ReturnType<typeof getTodayTasks>
>['tasks'][number]
