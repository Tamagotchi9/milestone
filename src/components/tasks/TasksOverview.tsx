import { Suspense } from 'react'
import TodayPlan from '@/components/tasks/TodayPlan'
import TodayPlanSkeleton from '@/components/tasks/TodayPlanSkeleton'

// Today's plan with its heading. Rendered by /dashboard/tasks and, under the
// task sheet, by /dashboard/tasks/[id] on a direct visit.
const TasksOverview = () => {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-2 p-4 md:p-8">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        Win today
      </h1>
      <Suspense fallback={<TodayPlanSkeleton />}>
        <TodayPlan />
      </Suspense>
    </div>
  )
}

export default TasksOverview
