import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import TodayPlan from '@/components/tasks/TodayPlan'
import { getTodayTasks } from '@/lib/tasks/get-today-tasks'
import type { TodayTask } from '@/lib/tasks/get-today-tasks'

// getTodayTasks is covered by its integration tests; here it only feeds the markup.
vi.mock('@/lib/tasks/get-today-tasks', () => ({
  getTodayTasks: vi.fn(),
}))

vi.mock('@/app/dashboard/tasks/actions', () => ({
  createTask: vi.fn(),
  deleteTask: vi.fn(),
  setTaskCompleted: vi.fn(),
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

  it('shows the three sections from high to low priority', async () => {
    await renderTodayPlan([])

    expect(
      screen
        .getAllByRole('region')
        .map((region) => region.getAttribute('aria-labelledby')),
    ).toEqual(['section-high', 'section-medium', 'section-low'])
  })

  it('puts each task into the section of its priority', async () => {
    await renderTodayPlan([
      makeTask('Ship the release', 'high'),
      makeTask('Read an article', 'medium'),
      makeTask('Buy milk', 'low'),
    ])

    const section = (name: string) => screen.getByRole('region', { name })
    expect(
      within(section('Must do today')).getByRole('link'),
    ).toHaveTextContent('Ship the release')
    expect(within(section('Should do')).getByRole('link')).toHaveTextContent(
      'Read an article',
    )
    expect(within(section('Don’t forget')).getByRole('link')).toHaveTextContent(
      'Buy milk',
    )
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
