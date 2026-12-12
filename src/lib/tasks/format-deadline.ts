export const formatDeadline = (deadline: string) => {
  const [year, month, day] = deadline.split('-')
  if (!year || !month || !day) return deadline

  return `${day}.${month}.${year}`
}
