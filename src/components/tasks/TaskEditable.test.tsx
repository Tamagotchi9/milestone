import { updateTask } from '@/app/dashboard/tasks/actions'
import TaskEditable from '@/components/tasks/TaskEditable'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/app/dashboard/tasks/actions', () => ({
  updateTask: vi.fn(),
}))

const task = {
  id: 'cd9c54e5-1b6f-4c4e-9a3e-2f1d8b7a6c50',
  title: 'Buy milk',
  description: 'Go to the shop and buy a 2 liter can bottle of milk',
} as const

const renderTaskEditable = () => {
  render(
    <TaskEditable task={task}>
      <article className="flex max-w-3xl flex-col gap-4">
        <h1 className="text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]">
          {task.title}
        </h1>
        {task.description && (
          <p className="leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line text-muted-foreground">
            {task.description}
          </p>
        )}
      </article>
    </TaskEditable>,
  )
  return userEvent.setup()
}

const openTaskEditForm = async () => {
  const user = renderTaskEditable()
  const editButton = screen.getByRole('button', {
    name: `Edit ${task.title}`,
  })

  await user.click(editButton)

  return user
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('TaskEditable', () => {
  it('shows Edit button and task title and description', async () => {
    renderTaskEditable()

    const editButton = screen.getByRole('button', {
      name: `Edit ${task.title}`,
    })

    expect(editButton).toBeInTheDocument()
    expect(screen.getByText(task.title)).toBeInTheDocument()
    expect(screen.getByText(task.description)).toBeInTheDocument()
  })
  it('opens edit form state on Edit click', async () => {
    await openTaskEditForm()

    const titleInput = screen.getByRole('textbox', { name: 'Title' })
    const descriptionTextarea = screen.getByRole('textbox', {
      name: 'Description',
    })
    const updateButton = screen.getByRole('button', { name: 'Update' })
    const cancelButton = screen.getByRole('button', { name: 'Cancel' })

    expect(titleInput).toBeInTheDocument()
    expect(descriptionTextarea).toBeInTheDocument()
    expect(updateButton).toBeInTheDocument()
    expect(cancelButton).toBeInTheDocument()
  })
  it('closes edit form state on Cancel click and do not call updateTask', async () => {
    const user = await openTaskEditForm()

    const cancelButton = screen.getByRole('button', { name: 'Cancel' })
    const titleInput = screen.getByRole('textbox', { name: 'Title' })
    await user.click(cancelButton)

    expect(updateTask).not.toHaveBeenCalled()
    expect(titleInput).not.toBeInTheDocument()
  })
  it('updates task with correct task id', async () => {
    vi.mocked(updateTask).mockResolvedValue({
      status: 'success',
      errors: {},
      values: { title: '', description: '' },
    })

    const user = await openTaskEditForm()

    const updateButton = screen.getByRole('button', { name: 'Update' })
    const titleInput = screen.getByRole('textbox', { name: 'Title' })

    await user.clear(titleInput)
    await user.type(titleInput, 'Buy pasta')
    await user.click(updateButton)

    expect(updateTask).toHaveBeenCalledWith(
      task.id,
      expect.anything(),
      expect.any(FormData),
    )
    const formData = vi.mocked(updateTask).mock.calls[0][2]
    expect(formData.get('title')).toBe('Buy pasta')
    expect(
      await screen.findByRole('button', { name: `Edit ${task.title}` }),
    ).toBeInTheDocument()
    expect(titleInput).not.toBeInTheDocument()
  })
  it('shows validations errors', async () => {
    vi.mocked(updateTask).mockResolvedValue({
      status: 'error',
      errors: { title: 'Title is required' },
      values: { title: '', description: '' },
    })

    const user = await openTaskEditForm()

    const updateButton = screen.getByRole('button', { name: 'Update' })
    const titleInput = screen.getByRole('textbox', { name: 'Title' })

    await user.clear(titleInput)
    await user.click(updateButton)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Title is required',
    )
  })
})
