import TaskPeek from '@/components/tasks/TaskPeek'

// A click on a task card: the list stays as it is and the sheet opens over
// it. Closing goes back in history, to the list.
const TaskPeekPage = ({ params }: PageProps<'/dashboard/tasks/[id]'>) => {
  return <TaskPeek params={params} />
}

export default TaskPeekPage
