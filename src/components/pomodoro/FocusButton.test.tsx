import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FocusButton from '@/components/pomodoro/FocusButton'
import { getSnapshot, pomodoroActions } from '@/lib/pomodoro/store'

vi.mock('@/app/dashboard/pomidoro/actions', () => ({
  recordFocusSession: vi.fn(),
}))

const bankTask = {
  id: 'cd9c54e5-1b6f-4c4e-9a3e-2f1d8b7a6c50',
  title: 'Call the bank',
}
const milkTask = {
  id: '27726ae4-3c1d-4b8e-9f2a-6d5e4c3b2a10',
  title: 'Buy milk',
}

const focusButton = (title: string) =>
  screen.getByRole('button', { name: `Focus on ${title}` })

const renderFocusButtons = () => {
  render(
    <>
      <FocusButton task={bankTask} />
      <FocusButton task={milkTask} />
    </>,
  )
  return userEvent.setup()
}

beforeEach(() => {
  pomodoroActions.reset()
  pomodoroActions.setTask(null)
})

describe('FocusButton', () => {
  it('is not pressed while its task is not in focus', () => {
    renderFocusButtons()

    expect(focusButton('Call the bank')).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('takes the task into focus and starts the timer', async () => {
    const user = renderFocusButtons()

    await user.click(focusButton('Call the bank'))

    expect(focusButton('Call the bank')).toHaveAttribute('aria-pressed', 'true')
    expect(focusButton('Buy milk')).toHaveAttribute('aria-pressed', 'false')
    expect(getSnapshot().state).toMatchObject({
      status: 'running',
      task: bankTask,
    })
  })

  it('switches the task without restarting a running timer', async () => {
    const user = renderFocusButtons()
    await user.click(focusButton('Call the bank'))
    const { endsAt, sessionId } = getSnapshot().state

    await user.click(focusButton('Buy milk'))

    expect(focusButton('Call the bank')).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(focusButton('Buy milk')).toHaveAttribute('aria-pressed', 'true')
    expect(getSnapshot().state).toMatchObject({
      status: 'running',
      task: milkTask,
      endsAt,
      sessionId,
    })
  })

  it('switches the task without resuming a paused timer', async () => {
    const user = renderFocusButtons()
    await user.click(focusButton('Call the bank'))
    act(() => pomodoroActions.pause())
    const { remainingMs, sessionId } = getSnapshot().state

    await user.click(focusButton('Buy milk'))

    expect(focusButton('Buy milk')).toHaveAttribute('aria-pressed', 'true')
    expect(getSnapshot().state).toMatchObject({
      status: 'paused',
      task: milkTask,
      remainingMs,
      sessionId,
    })
  })

  it('does not start the timer during a break', async () => {
    pomodoroActions.skip()
    const user = renderFocusButtons()

    await user.click(focusButton('Call the bank'))

    expect(focusButton('Call the bank')).toHaveAttribute('aria-pressed', 'true')
    expect(getSnapshot().state).toMatchObject({
      status: 'idle',
      task: bankTask,
    })
  })
})
