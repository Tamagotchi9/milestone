import { SearchXIcon } from 'lucide-react'

const TaskNotFound = () => {
  return (
    <div className="flex flex-col items-center gap-3 pt-10 text-center">
      <SearchXIcon aria-hidden className="size-8 text-muted-foreground" />
      <h1 className="text-lg font-semibold">Task not found</h1>
      <p className="text-sm text-muted-foreground">
        This task does not exist or was deleted.
      </p>
    </div>
  )
}

export default TaskNotFound
