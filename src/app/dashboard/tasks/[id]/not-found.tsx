import TasksOverview from '@/components/tasks/TasksOverview'
import TaskSheet from '@/components/tasks/TaskSheet'
import TaskNotFound from '@/components/tasks/TaskNotFound'

// notFound() replaces the whole [id] page, so the list is rendered again here
// to keep the same look as the intercepted sheet.
const TaskPageNotFound = () => {
  return (
    <>
      <TasksOverview />
      <TaskSheet closeTo="/dashboard/tasks">
        <TaskNotFound />
      </TaskSheet>
    </>
  )
}

export default TaskPageNotFound
