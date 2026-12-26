import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import TodayPlan from '@/components/tasks/TodayPlan'
import { getTodayTasks } from '@/lib/tasks/get-today-tasks'
import type { TodayTask } from '@/lib/tasks/get-today-tasks'

vi.mock('@/lib/tasks/get-today-tasks', () => ({
  getTodayTasks: vi.fn(),
}))

vi.mock('@/app/dashboard/tasks/actions', () => ({
  createTask: vi.fn(),
  deleteTask: vi.fn(),
  setTaskCompleted: vi.fn(),
}))

vi.mock('@/app/dashboard/pomidoro/actions', () => ({
  recordFocusSession: vi.fn(),
}))

const makeTask = (
  title: string,
  priority: TodayTask['priority'],
  done = false,
): TodayTask => ({
  id: crypto.randomUUID(),
  title,
  priority,
  completedAt: done ? '2026-12-12T09:00:00+00:00' : null,
  carriedOver: false,
  pomodoros: 0,
})

const renderTodayPlan = async (tasks: TodayTask[]) => {
  vi.mocked(getTodayTasks).mockResolvedValue({ today: '2026-12-12', tasks })
  render(await TodayPlan())
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('TodayPlan', () => {
  it("shows today's date from the server", async () => {
    await renderTodayPlan([])

    const date = screen.getByText('Saturday 12 December')
    expect(date.tagName).toBe('TIME')
    expect(date).toHaveAttribute('dateTime', '2026-12-12')
  })

  it('shows the three priority sections', async () => {
    await renderTodayPlan([])

    expect(screen.getAllByRole('region')).toHaveLength(3)
  })

  it('sums up how much of the day is done', async () => {
    await renderTodayPlan([
      makeTask('One', 'high', true),
      makeTask('Two', 'medium'),
    ])

    expect(screen.getByText(/1 of 2 done/)).toBeInTheDocument()
  })

  it('shows no summary for an empty day', async () => {
    await renderTodayPlan([])

    expect(screen.queryByText(/of \d+ done/)).not.toBeInTheDocument()
  })
})
