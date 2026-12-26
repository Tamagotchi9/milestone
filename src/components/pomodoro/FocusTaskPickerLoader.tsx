import FocusTaskPicker from '@/components/pomodoro/FocusTaskPicker'
import { getTodayTasks } from '@/lib/tasks/get-today-tasks'

const FocusTaskPickerLoader = async () => {
  const { tasks } = await getTodayTasks()
  const openTasks = tasks
    .filter((task) => task.completedAt === null)
    .map(({ id, title }) => ({ id, title }))

  return <FocusTaskPicker tasks={openTasks} />
}

export default FocusTaskPickerLoader
