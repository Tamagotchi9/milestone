import { and, eq, gte, sql } from 'drizzle-orm'
import { pomodoroSessions } from '@/db/schema'
import { withUserDb } from '@/db/with-user-db'

const kyivDayStart = sql`(public.app_today()::timestamp at time zone 'Europe/Kyiv')`

export const getTodayFocusStats = () =>
  withUserDb(async (tx) => {
    const [stats] = await tx
      .select({
        completedCount: sql<number>`count(*)::int`,
        focusSeconds: sql<number>`coalesce(sum(${pomodoroSessions.actualSeconds}), 0)::int`,
      })
      .from(pomodoroSessions)
      .where(
        and(
          eq(pomodoroSessions.status, 'completed'),
          gte(pomodoroSessions.completedAt, kyivDayStart),
        ),
      )
    return stats
  })
