import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import TaskDetails from '@/components/tasks/TaskDetails'
import { getTask } from '@/lib/tasks/get-task'
import { getSubtasks } from '@/lib/tasks/get-subtasks'

type TaskWithPomodoros = NonNullable<Awaited<ReturnType<typeof getTask>>>

vi.mock('@/lib/tasks/get-task', () => ({
  getTask: vi.fn(),
}))

vi.mock('@/lib/tasks/get-subtasks', () => ({
  getSubtasks: vi.fn(),
}))

vi.mock('@/app/dashboard/tasks/actions', () => ({
  updateTask: vi.fn(),
  updateTaskPriority: vi.fn(),
  setTaskCompleted: vi.fn(),
  createSubtask: vi.fn(),
}))

vi.mock('@/app/dashboard/pomidoro/actions', () => ({
  recordFocusSession: vi.fn(),
}))

const task: TaskWithPomodoros = {
  id: 'cd9c54e5-1b6f-4c4e-9a3e-2f1d8b7a6c50',
  userId: '27726ae4-3c1d-4b8e-9f2a-6d5e4c3b2a10',
  parentTaskId: null,
  title: 'Write the task page',
  description: 'Show all task fields',
  priority: 'high',
  deadline: '2026-11-30',
  createdAt: '2026-11-26T10:00:00+00:00',
  updatedAt: '2026-11-26T10:00:00+00:00',
  plannedFor: '2026-11-26',
  completedAt: null,
  pomodoros: 0,
}

const renderTaskDetails = async (value: TaskWithPomodoros = task) => {
  vi.mocked(getTask).mockResolvedValue(value)
  vi.mocked(getSubtasks).mockResolvedValue([])
  render(await TaskDetails({ id: value.id }))
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('TaskDetails', () => {
  it('loads the task by id', async () => {
    await renderTaskDetails()

    expect(getTask).toHaveBeenCalledWith(task.id)
  })

  it('offers to edit the task', async () => {
    await renderTaskDetails()

    expect(
      screen.getByRole('button', { name: 'Edit Write the task page' }),
    ).toBeInTheDocument()
  })

  it('shows the title as the page heading', async () => {
    await renderTaskDetails()

    expect(
      screen.getByRole('heading', { level: 1, name: 'Write the task page' }),
    ).toBeInTheDocument()
  })

  it('shows the description', async () => {
    await renderTaskDetails()

    expect(screen.getByText('Show all task fields')).toBeInTheDocument()
  })

  it('lets the priority, and so the section, be changed from the sheet', async () => {
    await renderTaskDetails()

    expect(
      screen.getByRole('button', { name: 'Priority: High. Change priority' }),
    ).toBeInTheDocument()
  })

  it('shows an open task as not done, title not struck through', async () => {
    await renderTaskDetails()

    expect(screen.getByRole('checkbox', { name: 'Done' })).not.toBeChecked()
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveClass(
      'line-through',
    )
  })

  it('shows a done task as done, title struck through', async () => {
    await renderTaskDetails({
      ...task,
      completedAt: '2026-11-26T12:00:00+00:00',
    })

    expect(screen.getByRole('checkbox', { name: 'Done' })).toBeChecked()
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass(
      'line-through',
    )
  })

  it('shows the deadline as DD.MM.YYYY with a machine-readable date', async () => {
    await renderTaskDetails()

    const deadline = screen.getByText('30.11.2026')
    expect(deadline.tagName).toBe('TIME')
    expect(deadline).toHaveAttribute('dateTime', '2026-11-30')
  })

  it('hides description and deadline when they are not set', async () => {
    await renderTaskDetails({ ...task, description: null, deadline: null })

    expect(screen.queryByText('Show all task fields')).not.toBeInTheDocument()
    expect(screen.queryByText(/deadline/i)).not.toBeInTheDocument()
  })

  it('lets not found from getTask bubble up to not-found.tsx', async () => {
    vi.mocked(getTask).mockRejectedValue(new Error('Not found'))

    await expect(TaskDetails({ id: 'abc' })).rejects.toThrow('Not found')
  })
})
