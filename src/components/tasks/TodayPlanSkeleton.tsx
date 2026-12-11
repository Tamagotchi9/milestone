import { Skeleton } from '@/components/ui/skeleton'

const TodayPlanSkeleton = () => {
  return (
    <div
      aria-busy="true"
      aria-label="Loading today's plan"
      className="flex flex-col gap-4"
    >
      <Skeleton className="h-6 w-56" />
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className="h-40 rounded-2xl" />
      ))}
    </div>
  )
}

export default TodayPlanSkeleton
