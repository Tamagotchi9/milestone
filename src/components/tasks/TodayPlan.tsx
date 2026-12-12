import { getTodayTasks } from '@/lib/tasks/get-today-tasks'
import { formatDay } from '@/lib/tasks/format-day'
import TaskSections from '@/components/tasks/TaskSections'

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
      <TaskSections tasks={tasks} />
    </div>
  )
}

export default TodayPlan
