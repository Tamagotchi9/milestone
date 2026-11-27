import TasksOverview from '@/components/tasks/TasksOverview'
import TaskPeek from '@/components/tasks/TaskPeek'

// A direct visit or a reload of a task URL: there is no separate task page,
// the list renders with the task sheet over it, as after a click on a card.
// Not async: TaskPeek awaits params behind Suspense.
const TaskPage = ({ params }: PageProps<'/dashboard/tasks/[id]'>) => {
  return (
    <>
      <TasksOverview />
      <TaskPeek params={params} closeTo="/dashboard/tasks" />
    </>
  )
}

export default TaskPage
