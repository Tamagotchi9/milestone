import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import TaskSection from '@/components/tasks/TaskSection'
import type { TodayTask } from '@/lib/tasks/get-today-tasks'

vi.mock('@/app/dashboard/tasks/actions', () => ({
  createTask: vi.fn(),
  deleteTask: vi.fn(),
  setTaskCompleted: vi.fn(),
}))

vi.mock('@/app/dashboard/pomidoro/actions', () => ({
  recordFocusSession: vi.fn(),
}))

const makeTask = (title: string, done = false): TodayTask => ({
  id: crypto.randomUUID(),
  title,
  priority: 'high',
  completedAt: done ? '2026-12-12T09:00:00+00:00' : null,
  carriedOver: false,
  pomodoros: 0,
})

describe('TaskSection', () => {
  it('is a region named by its heading, with a description', () => {
    render(<TaskSection priority="high" tasks={[]} />)

    const section = screen.getByRole('region', { name: 'Must do today' })
    expect(section).toHaveTextContent(
      'Not done today means an earlier start tomorrow.',
    )
  })

  it('lists its tasks in the given order', () => {
    render(
      <TaskSection
        priority="high"
        tasks={[makeTask('First'), makeTask('Second', true)]}
      />,
    )

    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(
      items.map((item) => within(item).getByRole('link').textContent),
    ).toEqual(['First', 'Second'])
  })

  it('counts done tasks', () => {
    render(
      <TaskSection
        priority="medium"
        tasks={[makeTask('One', true), makeTask('Two'), makeTask('Three')]}
      />,
    )

    expect(screen.getByText('1/3')).toHaveTextContent('1/3 done')
  })

  it('says it is empty and shows no count without tasks', () => {
    render(<TaskSection priority="low" tasks={[]} />)

    expect(screen.getByText('Nothing here yet.')).toBeInTheDocument()
    expect(screen.queryByText(/done/)).not.toBeInTheDocument()
  })

  it('offers to add a task with its own priority', () => {
    render(<TaskSection priority="low" tasks={[]} />)

    expect(
      screen.getByRole('textbox', { name: 'Add a low priority task' }),
    ).toBeInTheDocument()
  })
})
