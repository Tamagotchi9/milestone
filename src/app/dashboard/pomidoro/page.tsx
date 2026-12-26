import { Suspense } from 'react'
import FocusTaskPickerLoader from '@/components/pomodoro/FocusTaskPickerLoader'
import PomodoroSettingsDialog from '@/components/pomodoro/PomodoroSettingsDialog'
import PomodoroTimer from '@/components/pomodoro/PomodoroTimer'
import TaskDonePrompt from '@/components/pomodoro/TaskDonePrompt'
import TodayFocusStats from '@/components/pomodoro/TodayFocusStats'
import { Skeleton } from '@/components/ui/skeleton'

const PomidoroPage = () => (
  <div className="mx-auto flex w-full max-w-xl flex-col gap-6 p-4 md:p-8">
    <div className="flex items-center justify-between gap-4">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        Focus
      </h1>
      <PomodoroSettingsDialog />
    </div>
    <PomodoroTimer />
    <TaskDonePrompt />
    <Suspense fallback={<Skeleton className="h-15 w-full" />}>
      <FocusTaskPickerLoader />
    </Suspense>
    <Suspense fallback={<Skeleton className="h-20 w-full" />}>
      <TodayFocusStats />
    </Suspense>
  </div>
)

export default PomidoroPage
