# 0002. The task sheet is an intercepting route

- Status: accepted
- Date: 2026-12-12

## Context

A task opens in a side sheet over today's plan. The sheet must have its own URL that can be shared and reloaded, browser back must close it, and the list must stay as it is behind it.

## Decision

- `/dashboard/tasks/[id]` is intercepted by the `@modal` parallel slot in `src/app/dashboard/layout.tsx`. A click on a task title goes to `@modal/(.)tasks/[id]/page.tsx`, which renders `TaskPeek` over the unchanged list. Closing goes back in history, to the list.
- A direct visit or a reload of the URL is not intercepted and renders `tasks/[id]/page.tsx`. There is no separate task page: it renders `TasksOverview` with `TaskPeek` over it and passes `closeTo="/dashboard/tasks"`, because there is no history entry to go back to.
- The slot keeps its last state on a soft navigation unless the new URL matches a page in it. `@modal/page.tsx` matches `/dashboard` and `@modal/[...catchAll]/page.tsx` matches every other dashboard URL, both rendering `null`, so a sidebar link closes the sheet. `(.)tasks/[id]` is more specific and still wins for a task. `@modal/default.tsx` renders `null` for hard navigations.
- `TaskSheet` is controlled and always open while mounted: the URL is the source of truth and closing is a navigation. An uncontrolled sheet would come back closed on forward navigation, because the router keeps visited pages alive.
- `notFound()` from `getTask` inside the sheet lands in `@modal/(.)tasks/[id]/not-found.tsx`, so the list stays visible. On a direct visit `notFound()` replaces the whole `[id]` page, so `tasks/[id]/not-found.tsx` renders the list and the sheet again to look the same.
- `TaskDetails` passes only `id`, `title` and `description` to the client `TaskEditable`, so the rest of the task row stays out of the RSC payload.

## Consequences

Two entry points (intercepted and direct) and two not-found pages have to stay in step. Closing behaves differently on a direct visit (push) and after a click (back).
