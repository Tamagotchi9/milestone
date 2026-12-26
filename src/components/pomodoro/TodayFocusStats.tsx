import { formatFocusDuration } from '@/lib/pomodoro/format-focus-duration'
import { getTodayFocusStats } from '@/lib/pomodoro/get-today-focus-stats'

const TodayFocusStats = async () => {
  const { completedCount, focusSeconds } = await getTodayFocusStats()

  return (
    <dl className="grid grid-cols-2 gap-3">
      <div className="rounded-xl border px-4 py-3">
        <dt className="text-sm text-muted-foreground">Pomodoros today</dt>
        <dd className="text-2xl font-semibold tabular-nums">
          <span aria-hidden>🍅 </span>
          {completedCount}
        </dd>
      </div>
      <div className="rounded-xl border px-4 py-3">
        <dt className="text-sm text-muted-foreground">Focus time today</dt>
        <dd className="text-2xl font-semibold tabular-nums">
          {formatFocusDuration(focusSeconds)}
        </dd>
      </div>
    </dl>
  )
}

export default TodayFocusStats
