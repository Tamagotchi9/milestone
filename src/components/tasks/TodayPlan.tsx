import { getTodayTasks } from '@/lib/tasks/get-today-tasks'
import { formatDay } from '@/lib/tasks/format-day'
import TaskSection from '@/components/tasks/TaskSection'
import { TASK_SECTION_ORDER } from '@/lib/tasks/sections'

// Today's date and the three priority sections, from top to bottom.
const TodayPlan = async () => {
  const { today, tasks } = await getTodayTasks()
  const done = tasks.filter((task) => task.completedAt !== null).length

  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted-foreground">
        <time dateTime={today}>{formatDay(today)}</time>
        {tasks.length > 0 && (
          <span>
            {' · '}
            {done} of {tasks.length} done
          </span>
        )}
      </p>
      {TASK_SECTION_ORDER.map((priority) => (
        <TaskSection
          key={priority}
          priority={priority}
          tasks={tasks.filter((task) => task.priority === priority)}
        />
      ))}
    </div>
  )
}

export default TodayPlan
