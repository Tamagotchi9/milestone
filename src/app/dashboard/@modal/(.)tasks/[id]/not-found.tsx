import TaskSheet from '@/components/tasks/TaskSheet'
import TaskNotFound from '@/components/tasks/TaskNotFound'

// notFound() from getTask inside the sheet lands here, not in
// tasks/[id]/not-found, so the list stays visible behind the sheet.
const TaskPeekNotFound = () => {
  return (
    <TaskSheet>
      <TaskNotFound />
    </TaskSheet>
  )
}

export default TaskPeekNotFound
