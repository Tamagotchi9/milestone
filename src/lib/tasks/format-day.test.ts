import { describe, it, expect } from 'vitest'
import { formatDay } from '@/lib/tasks/format-day'

describe('formatDay', () => {
  it('formats a date as weekday, day and month', () => {
    expect(formatDay('2026-12-12')).toBe('Saturday 12 December')
  })
  it('keeps the first day of the month on that day', () => {
    expect(formatDay('2026-12-01')).toBe('Tuesday 1 December')
  })
  it('returns the value unchanged if it is not a date', () => {
    expect(formatDay('today')).toBe('today')
  })
})
