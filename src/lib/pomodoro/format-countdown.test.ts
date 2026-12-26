import { formatCountdown } from '@/lib/pomodoro/format-countdown'
import { describe, expect, it } from 'vitest'

describe('formatCountdown', () => {
  it.each([
    { name: 'whole minutes', ms: 1_500_000, expected: '25:00' },
    { name: 'single-digit minutes', ms: 300_000, expected: '05:00' },
    { name: 'single-digit seconds', ms: 65_000, expected: '01:05' },
    { name: 'the last second of a minute', ms: 59_000, expected: '00:59' },
    { name: 'more than an hour', ms: 5_400_000, expected: '90:00' },
    { name: 'zero', ms: 0, expected: '00:00' },
  ])('formats $name as $expected', ({ ms, expected }) => {
    expect(formatCountdown(ms)).toBe(expected)
  })

  it.each([
    { ms: 1_499_750, expected: '25:00' },
    { ms: 1_499_000, expected: '24:59' },
    { ms: 59_001, expected: '01:00' },
    { ms: 1, expected: '00:01' },
  ])('rounds $ms ms up to $expected', ({ ms, expected }) => {
    expect(formatCountdown(ms)).toBe(expected)
  })
})
