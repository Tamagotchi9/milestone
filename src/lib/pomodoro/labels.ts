import type { PhaseKind } from '@/types/pomodoro'

export const PHASE_LABELS: Record<PhaseKind, string> = {
  focus: 'Focus',
  shortBreak: 'Short break',
  longBreak: 'Long break',
}

export const PHASE_EMOJI: Record<PhaseKind, string> = {
  focus: '🍅',
  shortBreak: '☕',
  longBreak: '🌴',
}
