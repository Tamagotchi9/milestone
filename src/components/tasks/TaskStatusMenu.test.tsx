import { beforeEach, describe, expect, it, vi } from 'vitest'
import { updateTaskStatus } from '@/app/dashboard/tasks/actions'
import { act, render, screen } from '@testing-library/react'
import TaskStatusMenu, {
  type TaskStatusMenuProps,
} from '@/components/tasks/TaskStatusMenu'
import userEvent from '@testing-library/user-event'

vi.mock('@/app/dashboard/tasks/actions', () => ({
  updateTaskStatus: vi.fn(),
}))

const task = {
  id: 'cd9c54e5-1b6f-4c4e-9a3e-2f1d8b7a6c50',
  status: 'created',
} as const

const renderTaskStatusMenu = () => {
  const { rerender } = render(
    <TaskStatusMenu id={task.id} status={task.status} />,
  )
  const rerenderWith = (props: Partial<TaskStatusMenuProps>) =>
    rerender(<TaskStatusMenu id={task.id} status={task.status} {...props} />)
  return { user: userEvent.setup(), rerenderWith }
}

const renderOpenMenu = async () => {
  const { user, rerenderWith } = renderTaskStatusMenu()
  await user.click(
    screen.getByRole('button', { name: 'Status: To do. Change status' }),
  )
  return { user, rerenderWith }
}

const mockPendingStatusUpdate = () => {
  let resolveUpdate!: () => void
  vi.mocked(updateTaskStatus).mockReturnValue(
    new Promise((resolve) => {
      resolveUpdate = resolve
    }),
  )
  return () => act(async () => resolveUpdate())
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('TaskStatusMenu', () => {
  it('lists every status with the current one checked', async () => {
    await renderOpenMenu()

    const items = screen.getAllByRole('menuitemradio')
    expect(items.map((item) => item.textContent)).toEqual([
      'To do',
      'In progress',
      'Completed',
      'On hold',
      'Blocked',
      'Abandoned',
    ])
    expect(screen.getByRole('menuitemradio', { name: 'To do' })).toBeChecked()
    expect(
      screen.getByRole('menuitemradio', { name: 'Completed' }),
    ).not.toBeChecked()
  })

  it('shows the new status while the update is pending', async () => {
    const finishUpdate = mockPendingStatusUpdate()
    const { user } = await renderOpenMenu()

    await user.click(screen.getByRole('menuitemradio', { name: 'Completed' }))

    expect(
      screen.getByRole('button', { name: 'Status: Completed. Change status' }),
    ).toBeInTheDocument()
    expect(updateTaskStatus).toHaveBeenCalledExactlyOnceWith(
      task.id,
      'completed',
    )

    await finishUpdate()
  })

  it('shows the status from props once the update finishes', async () => {
    const finishUpdate = mockPendingStatusUpdate()
    const { user, rerenderWith } = await renderOpenMenu()
    await user.click(screen.getByRole('menuitemradio', { name: 'Completed' }))

    // The server answers with another status, e.g. it was changed in another
    // tab. While the update is pending, the optimistic value still wins.
    rerenderWith({ status: 'blocked' })
    expect(
      screen.getByRole('button', { name: 'Status: Completed. Change status' }),
    ).toBeInTheDocument()

    await finishUpdate()

    expect(
      screen.getByRole('button', { name: 'Status: Blocked. Change status' }),
    ).toBeInTheDocument()
  })

  it('does not call the action when the current status is picked again', async () => {
    const { user } = await renderOpenMenu()

    await user.click(screen.getByRole('menuitemradio', { name: 'To do' }))

    expect(updateTaskStatus).not.toHaveBeenCalled()
  })
})
