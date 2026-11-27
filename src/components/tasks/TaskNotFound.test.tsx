import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import TaskNotFound from '@/components/tasks/TaskNotFound'

describe('TaskNotFound', () => {
  it('shows a heading and explains why', () => {
    render(<TaskNotFound />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Task not found' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('This task does not exist or was deleted.'),
    ).toBeInTheDocument()
  })
})
