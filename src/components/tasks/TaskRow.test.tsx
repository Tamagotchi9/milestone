import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { setTaskCompleted } from '@/app/dashboard/tasks/actions'
import TaskRow from '@/components/tasks/TaskRow'

vi.mock('@/app/dashboard/tasks/actions', () => ({
  setTaskCompleted: vi.fn(),
  deleteTask: vi.fn(),
}))

vi.mock('@/app/dashboard/pomidoro/actions', () => ({
  recordFocusSession: vi.fn(),
}))

const task = {
  id: 'cd9c54e5-1b6f-4c4e-9a3e-2f1d8b7a6c50',
  title: 'Call the bank',
  completedAt: null,
  carriedOver: false,
  pomodoros: 0,
}

const doneAt = '2026-12-12T09:00:00+00:00'

const renderTaskRow = (props: Partial<typeof task> | object = {}) => {
  render(<TaskRow task={{ ...task, ...props }} />)
  return userEvent.setup()
}

const mockPendingUpdate = () => {
  let resolveUpdate!: () => void
  vi.mocked(setTaskCompleted).mockReturnValue(
    new Promise((resolve) => {
      resolveUpdate = resolve
    }),
  )
  return () => act(async () => resolveUpdate())
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('TaskRow', () => {
  it('links the title to the task sheet', () => {
    renderTaskRow()

    expect(screen.getByRole('link', { name: 'Call the bank' })).toHaveAttribute(
      'href',
      `/dashboard/tasks/${task.id}`,
    )
  })

  it('shows an open task unchecked and not struck through', () => {
    renderTaskRow()

    expect(
      screen.getByRole('checkbox', { name: 'Done: Call the bank' }),
    ).not.toBeChecked()
    expect(screen.getByRole('link')).not.toHaveClass('line-through')
  })

  it('shows a done task checked and struck through', () => {
    renderTaskRow({ completedAt: doneAt })

    expect(
      screen.getByRole('checkbox', { name: 'Done: Call the bank' }),
    ).toBeChecked()
    expect(screen.getByRole('link')).toHaveClass('line-through')
  })

  it('ticks the task off at once while the update is pending', async () => {
    const finishUpdate = mockPendingUpdate()
    const user = renderTaskRow()

    await user.click(
      screen.getByRole('checkbox', { name: 'Done: Call the bank' }),
    )

    expect(screen.getByRole('checkbox')).toBeChecked()
    expect(screen.getByRole('link')).toHaveClass('line-through')
    expect(setTaskCompleted).toHaveBeenCalledExactlyOnceWith(task.id, true)

    await finishUpdate()
  })

  it('unticks a done task', async () => {
    const finishUpdate = mockPendingUpdate()
    const user = renderTaskRow({ completedAt: doneAt })

    await user.click(screen.getByRole('checkbox'))

    expect(screen.getByRole('checkbox')).not.toBeChecked()
    expect(setTaskCompleted).toHaveBeenCalledExactlyOnceWith(task.id, false)

    await finishUpdate()
  })

  it('marks an open task carried over from an earlier day', () => {
    renderTaskRow({ carriedOver: true })

    expect(screen.getByText('carried over')).toBeInTheDocument()
  })

  it('drops the carried over mark once the task is done', () => {
    renderTaskRow({ carriedOver: true, completedAt: doneAt })

    expect(screen.queryByText('carried over')).not.toBeInTheDocument()
  })

  it('has a focus button on an open task', () => {
    renderTaskRow()

    expect(
      screen.getByRole('button', { name: 'Focus on Call the bank' }),
    ).toBeInTheDocument()
  })

  it('has no focus button on a done task', () => {
    renderTaskRow({ completedAt: doneAt })

    expect(
      screen.queryByRole('button', { name: 'Focus on Call the bank' }),
    ).not.toBeInTheDocument()
  })

  it('shows how many pomodoros the task has', () => {
    renderTaskRow({ pomodoros: 3 })

    expect(screen.getByTitle('3 pomodoros completed')).toHaveTextContent('3')
  })

  it('hides the pomodoro count when there are none', () => {
    renderTaskRow({ pomodoros: 0 })

    expect(screen.queryByText('Pomodoros:')).not.toBeInTheDocument()
  })

  it('has a delete button named after the task', () => {
    renderTaskRow()

    expect(
      screen.getByRole('button', { name: 'Delete Call the bank' }),
    ).toBeInTheDocument()
  })

  it('has a move button for dragging the task to another section', () => {
    renderTaskRow()

    expect(
      screen.getByRole('button', { name: 'Move Call the bank' }),
    ).toBeInTheDocument()
  })

  it('a click on the move button does not complete the task', async () => {
    const user = renderTaskRow()

    await user.click(screen.getByRole('button', { name: 'Move Call the bank' }))

    expect(screen.getByRole('checkbox')).not.toBeChecked()
    expect(setTaskCompleted).not.toHaveBeenCalled()
  })

  it('a click on the move button does not open the sheet', async () => {
    const user = renderTaskRow()
    const onLinkClick = vi.fn()
    screen.getByRole('link').addEventListener('click', onLinkClick)

    await user.click(screen.getByRole('button', { name: 'Move Call the bank' }))

    expect(onLinkClick).not.toHaveBeenCalled()
  })
})
