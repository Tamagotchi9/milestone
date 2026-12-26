interface PomodoroCountProps {
  count: number
}

const PomodoroCount = ({ count }: PomodoroCountProps) =>
  count > 0 ? (
    <span
      className="text-xs text-muted-foreground tabular-nums"
      title={`${count} pomodoro${count === 1 ? '' : 's'} completed`}
    >
      <span aria-hidden>🍅</span>
      <span className="sr-only">Pomodoros:</span> {count}
    </span>
  ) : null

export default PomodoroCount
