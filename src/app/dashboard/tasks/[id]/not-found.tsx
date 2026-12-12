import TasksOverview from '@/components/tasks/TasksOverview'
import TaskSheet from '@/components/tasks/TaskSheet'
import TaskNotFound from '@/components/tasks/TaskNotFound'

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
