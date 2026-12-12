import type { Task } from '@/db/types'

// Today's plan is three sections, one per priority, from top to bottom.
export const TASK_SECTION_ORDER = ['high', 'medium', 'low'] as const

export const TASK_SECTION: Record<
  Task['priority'],
  {
    title: string
    description: string
    // Also colours the ring shown while a task is dragged over the section.
    className: string
    dotClassName: string
  }
> = {
  high: {
    title: 'Must do today',
    description: 'Not done today means an earlier start tomorrow.',
    className:
      'border-rose-500/25 bg-rose-500/[0.06] ring-rose-500/50 dark:border-rose-400/25 dark:bg-rose-400/[0.08] dark:ring-rose-400/50',
    dotClassName: 'bg-rose-500 dark:bg-rose-400',
  },
  medium: {
    title: 'Should do',
    description: 'Good to get done today.',
    className:
      'border-amber-500/25 bg-amber-500/[0.06] ring-amber-500/50 dark:border-amber-400/25 dark:bg-amber-400/[0.08] dark:ring-amber-400/50',
    dotClassName: 'bg-amber-500 dark:bg-amber-400',
  },
  low: {
    title: 'Don’t forget',
    description: 'Off the main goal, but worth keeping in mind.',
    className:
      'border-emerald-500/25 bg-emerald-500/[0.06] ring-emerald-500/50 dark:border-emerald-400/25 dark:bg-emerald-400/[0.08] dark:ring-emerald-400/50',
    dotClassName: 'bg-emerald-500 dark:bg-emerald-400',
  },
}
