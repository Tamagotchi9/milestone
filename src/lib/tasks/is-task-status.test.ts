import { describe, it, expect } from 'vitest'
import { isTaskStatus } from '@/lib/tasks/is-task-status'

describe('isTaskStatus', () => {
  it.each([
    'created',
    'in_progress',
    'completed',
    'on_hold',
    'blocked',
    'abandoned',
  ])('accepts %s', (value) => {
    expect(isTaskStatus(value)).toBe(true)
  })
  it.each([
    ['an unknown status', 'blocked_by'],
    ['an uppercase status', 'COMPLETED'],
    ['a status with surrounding whitespace', ' created '],
    ['an empty string', ''],
    ['a number', 42],
    ['null', null],
    ['undefined', undefined],
    ['an array with a priority', ['created']],
    ['toString', 'toString'],
  ])('rejects %s', (_, value) => {
    expect(isTaskStatus(value)).toBe(false)
  })
})
