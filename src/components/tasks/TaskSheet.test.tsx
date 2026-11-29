import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import TaskSheet from '@/components/tasks/TaskSheet'

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}))

const back = vi.fn()
const push = vi.fn()

const renderTaskSheet = (closeTo?: string) => {
  vi.mocked(useRouter).mockReturnValue({ back, push } as unknown as ReturnType<
    typeof useRouter
  >)
  render(
    <TaskSheet closeTo={closeTo}>
      <p>Task content</p>
    </TaskSheet>,
  )
  return userEvent.setup()
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('TaskSheet', () => {
  it('shows the content in an open dialog', () => {
    renderTaskSheet()

    const dialog = screen.getByRole('dialog', { name: 'Task details' })
    expect(dialog).toHaveTextContent('Task content')
  })

  it('goes back to the list when the close button is clicked', async () => {
    const user = renderTaskSheet()

    await user.click(screen.getByRole('button', { name: 'Close' }))

    expect(back).toHaveBeenCalledOnce()
  })

  it('goes back to the list on Escape', async () => {
    const user = renderTaskSheet()

    await user.keyboard('{Escape}')

    expect(back).toHaveBeenCalledOnce()
  })

  it('goes to closeTo instead of back when it is given', async () => {
    const user = renderTaskSheet('/dashboard/tasks')

    await user.click(screen.getByRole('button', { name: 'Close' }))

    expect(push).toHaveBeenCalledExactlyOnceWith('/dashboard/tasks')
    expect(back).not.toHaveBeenCalled()
  })

  it('stays open until the route changes', async () => {
    const user = renderTaskSheet()

    await user.keyboard('{Escape}')

    // router.back() unmounts the sheet; until then it must not close itself.
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
