import TaskPeek from '@/components/tasks/TaskPeek'

const TaskPeekPage = ({ params }: PageProps<'/dashboard/tasks/[id]'>) => {
  return <TaskPeek params={params} />
}

export default TaskPeekPage
