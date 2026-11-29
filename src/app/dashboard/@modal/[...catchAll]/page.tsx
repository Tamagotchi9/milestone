// Matches every other dashboard URL (/dashboard/tasks, /dashboard/habits, ...),
// so a sidebar link closes the task sheet. (.)tasks/[id] is more specific and
// still wins for a click on a task card.
const ModalCatchAll = () => null

export default ModalCatchAll
