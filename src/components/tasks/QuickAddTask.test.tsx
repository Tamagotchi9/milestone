import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createTask } from '@/app/dashboard/tasks/actions'
import QuickAddTask from '@/components/tasks/QuickAddTask'

vi.mock('@/app/dashboard/tasks/actions', () => ({
  createTask: vi.fn(),
}))

const success = {
  status: 'success',
  errors: {},
  values: { title: '', description: '' },
} as const

const renderQuickAdd = () => {
  render(<QuickAddTask priority="high" />)
  return userEvent.setup()
}

const titleInput = () =>
  screen.getByRole('textbox', { name: 'Add a high priority task' })

beforeEach(() => {
  vi.clearAllMocks()
})

describe('QuickAddTask', () => {
  it('adds the typed task with the priority of its section on Enter', async () => {
    vi.mocked(createTask).mockResolvedValue(success)
    const user = renderQuickAdd()

    await user.type(titleInput(), 'Call the bank{Enter}')

    expect(createTask).toHaveBeenCalledOnce()
    const formData = vi.mocked(createTask).mock.calls[0][1]
    expect(formData.get('title')).toBe('Call the bank')
    expect(formData.get('priority')).toBe('high')
  })

  it('clears the field after the task is added', async () => {
    vi.mocked(createTask).mockResolvedValue(success)
    const user = renderQuickAdd()

    await user.type(titleInput(), 'Call the bank')
    await user.click(screen.getByRole('button', { name: 'Add' }))

    await vi.waitFor(() => expect(titleInput()).toHaveValue(''))
  })

  it('shows the error and keeps the text when the action rejects it', async () => {
    vi.mocked(createTask).mockResolvedValue({
      status: 'error',
      errors: { title: 'Title is required' },
      values: { title: '  ', description: '' },
    })
    const user = renderQuickAdd()

    await user.type(titleInput(), '  {Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Title is required',
    )
    expect(titleInput()).toHaveValue('  ')
    expect(titleInput()).toHaveAttribute('aria-invalid', 'true')
  })
})
