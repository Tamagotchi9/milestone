import { Suspense } from 'react'
import TaskSheet from '@/components/tasks/TaskSheet'
import TaskDetails from '@/components/tasks/TaskDetails'
import TaskDetailsSkeleton from '@/components/tasks/TaskDetailsSkeleton'

interface TaskPeekProps {
  params: PageProps<'/dashboard/tasks/[id]'>['params']
  closeTo?: string
}

// The sheet opens at once; params and the task stream in behind Suspense,
// so the rest of the page stays in the static shell (Cache Components).
const TaskPeek = ({ params, closeTo }: TaskPeekProps) => {
  return (
    <TaskSheet closeTo={closeTo}>
      <Suspense fallback={<TaskDetailsSkeleton />}>
        {params.then(({ id }) => (
          <TaskDetails id={id} />
        ))}
      </Suspense>
    </TaskSheet>
  )
}

export default TaskPeek
