import { sql } from 'drizzle-orm'
import { pomodoroSessions, tasks } from '@/db/schema'

export const completedPomodoros = sql<number>`(
  select count(*)::int from ${pomodoroSessions}
  where ${pomodoroSessions.taskId} = ${tasks.id}
    and ${pomodoroSessions.status} = 'completed'
)`
