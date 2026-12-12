# 0008. Drag a task between priority sections

- Status: accepted
- Date: 2026-12-12

## Context

Dragging a task into another section changes its priority. There is no manual ordering. It must work with a pointer, a keyboard and a screen reader. Built on `@dnd-kit/core`.

## Decision

In `TaskSections`:

- The pointer sensor needs 4px of travel before a drag starts, so a click on the row stays a click.
- The keyboard coordinate getter moves a dragged task a whole section up or down on the arrow keys, instead of a few pixels at a time.
- The screen reader announcements name the task and the section; the defaults would read out the task's id.
- `DndContext` gets an id from `useId`, so the aria ids dnd-kit renders match after hydration.
- The section's `className` in `TASK_SECTION` also carries the ring colour shown while a task is over the section.

## Consequences

A move is a priority change only; adding ordering would need a position column.
