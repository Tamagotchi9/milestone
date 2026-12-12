# 0007. Task controls update optimistically

- Status: accepted
- Date: 2026-12-12

## Context

Ticking a task or changing its priority must feel instant, while the server stays the source of truth.

## Decision

- `useTaskCompleted` and `TaskPriorityMenu` use `useOptimistic` inside a transition: the control changes at once, and the server value takes over when `refresh()` brings it back. While the update is pending the optimistic value wins, even if the server sends a different one (e.g. changed in another tab).
- Radix calls `onValueChange` for the item that is already checked, so `TaskPriorityMenu` skips a change to the current priority instead of sending a no-op update.

## Consequences

When the transition ends, the control shows the server value again, so a failed update reverts on its own. The error itself goes to the nearest error boundary, as any error thrown in a transition does.
