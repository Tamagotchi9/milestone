import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Home from './page'

describe('Home', () => {
  it('leads with the motto, from the year down to the day', () => {
    render(<Home />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'To win a year, you have to win a month.' +
        'To win a month, you have to win a week.' +
        'To win a week, you have to win a day.' +
        'Win today.',
    )
  })

  it('keeps the app name in the header link home', () => {
    render(<Home />)

    expect(screen.getByRole('link', { name: 'Milestone' })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it("sends the visitor to today's plan", () => {
    render(<Home />)

    expect(screen.getByRole('link', { name: 'Plan today' })).toHaveAttribute(
      'href',
      '/dashboard/tasks',
    )
  })

  it('offers to sign in and to create an account', () => {
    render(<Home />)

    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/auth/sign-in',
    )
    expect(
      screen.getByRole('link', { name: 'Create an account' }),
    ).toHaveAttribute('href', '/auth/sign-up')
  })

  it('explains the three sections of a day, high priority first', () => {
    render(<Home />)

    const steps = within(
      screen.getByRole('region', { name: 'How a day is planned' }),
    ).getAllByRole('listitem')
    expect(steps.map((step) => step.firstChild?.textContent)).toEqual([
      'Must do today',
      'Should do',
      'Don’t forget',
    ])
  })
})
