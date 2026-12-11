const dayFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

// day is a Postgres `date` ('YYYY-MM-DD'), e.g. today from app_today().
// It is read and formatted as a UTC midnight, so no time zone can shift it.
export const formatDay = (day: string) => {
  const [year, month, date] = day.split('-').map(Number)
  if (!year || !month || !date) return day

  return dayFormat.format(new Date(Date.UTC(year, month - 1, date)))
}
