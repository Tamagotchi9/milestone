# 0003. Today's plan, carry-over and subtasks

- Status: accepted
- Date: 2026-12-12

## Context

The product is "plan today": a day has three priority sections, a task is done or not done, and what is left undone moves on until it is done.

## Decision

- `getTodayTasks` returns tasks planned for today, done or not, plus tasks left undone on earlier days ("carried over"). Open tasks come first. Subtasks are left out.
- `setTaskCompleted` sets `planned_for` to `greatest(planned_for, app_today())` when a task is ticked. A carried-over task is done today, so it moves to today and stays in today's list.
- `parseTaskForm` takes `priority` only from the quick-add form of a section, which sends it as a hidden field. The edit form has no such field, so an edit keeps the task's priority.
- `QuickAddTask` and `QuickAddSubtask` rely on React resetting a form after a successful action, so the field clears; on a validation error the state returns what was typed.
- Subtasks are one level deep. `createSubtask` refuses a parent that is itself a subtask; RLS hides other users' tasks, so a parent that is not found is not the user's. Subtasks live only in their task's sheet (`TaskSubtasks`), which is rendered outside `TaskEditable` so the list stays while the task is edited, and a subtask's sheet has no subtasks section.

## Consequences

A day is defined by `app_today()` in the database (Kyiv time), not by the browser or the server clock. Subtasks are not planned by day on their own.
