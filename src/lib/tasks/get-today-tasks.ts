import { tasks } from '@/db/schema'
import { withUserDb } from '@/db/with-user-db'
import { and, asc, eq, isNull, lt, or, sql } from 'drizzle-orm'
import { completedPomodoros } from '@/lib/pomodoro/completed-pomodoros'

const appToday = sql<string>`public.app_today()`

export const getTodayTasks = () =>
  withUserDb(async (tx) => {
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
        pomodoros: completedPomodoros,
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
