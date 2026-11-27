import { Skeleton } from '@/components/ui/skeleton'

const TaskDetailsSkeleton = () => {
  return (
    <div
      aria-busy="true"
      aria-label="Loading task"
      className="flex max-w-3xl flex-col gap-4"
    >
      <div className="flex gap-2">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-16 w-full" />
    </div>
  )
}

export default TaskDetailsSkeleton
