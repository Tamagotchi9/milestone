import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import TaskSections from '@/components/tasks/TaskSections'
import type { TodayTask } from '@/lib/tasks/get-today-tasks'

vi.mock('@/app/dashboard/tasks/actions', () => ({
  createTask: vi.fn(),
  deleteTask: vi.fn(),
  setTaskCompleted: vi.fn(),
  updateTaskPriority: vi.fn(),
}))

vi.mock('@/app/dashboard/pomidoro/actions', () => ({
  recordFocusSession: vi.fn(),
}))

const makeTask = (
  title: string,
  priority: TodayTask['priority'],
): TodayTask => ({
  id: crypto.randomUUID(),
  title,
  priority,
  completedAt: null,
  carriedOver: false,
  pomodoros: 0,
})

describe('TaskSections', () => {
  it('shows the three sections from high to low priority', () => {
    render(<TaskSections tasks={[]} />)

    expect(
      screen
        .getAllByRole('region')
        .map((region) => region.getAttribute('aria-labelledby')),
    ).toEqual(['section-high', 'section-medium', 'section-low'])
  })

  it('puts each task into the section of its priority', () => {
    render(
      <TaskSections
        tasks={[
          makeTask('Ship the release', 'high'),
          makeTask('Read an article', 'medium'),
          makeTask('Buy milk', 'low'),
        ]}
      />,
    )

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
})
