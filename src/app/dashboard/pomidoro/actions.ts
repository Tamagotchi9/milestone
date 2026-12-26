'use server'

import { sql } from 'drizzle-orm'
import { refresh } from 'next/cache'
import { pomodoroSessions, tasks } from '@/db/schema'
import { withUserDb } from '@/db/with-user-db'
import { parseFocusSession } from '@/lib/pomodoro/parse-focus-session'

export const recordFocusSession = async (input: unknown) => {
  const session = parseFocusSession(input)
  if (!session) {
    throw new Error('Invalid focus session')
  }

  await withUserDb((tx) =>
    tx
      .insert(pomodoroSessions)
      .values({
        id: session.sessionId,
        taskId:
          session.taskId === null
            ? null
            : sql`(select ${tasks.id} from ${tasks} where ${tasks.id} = ${session.taskId})`,
        durationMinutes: session.minutes,
        actualSeconds: session.actualSeconds,
        status: session.status,
        wasCompleted: session.status === 'completed',
        startedAt: sql`now() - make_interval(secs => ${session.actualSeconds})`,
        completedAt: sql`now()`,
      })
      .onConflictDoNothing({ target: pomodoroSessions.id }),
  )
  refresh()
}
