import TasksOverview from '@/components/tasks/TasksOverview'
import TaskPeek from '@/components/tasks/TaskPeek'

const TaskPage = ({ params }: PageProps<'/dashboard/tasks/[id]'>) => {
  return (
    <>
      <TasksOverview />
      <TaskPeek params={params} closeTo="/dashboard/tasks" />
    </>
  )
}

export default TaskPage
