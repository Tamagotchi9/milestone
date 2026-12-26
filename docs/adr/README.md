# Architecture decision records

Code in this repository has no comments (`local/no-comments` in `eslint.config.mjs`). A non-obvious decision is recorded here instead, one record per decision area, in the format of [Michael Nygard](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions).

To add a decision, extend the record of its area, or copy `template.md` to the next free number. Name the files and functions the decision is about, so a reader can find the record from the code with a search.

| #                                                     | Decision                                             |
| ----------------------------------------------------- | ---------------------------------------------------- |
| [0001](0001-record-decisions-in-adrs-not-comments.md) | Record decisions in ADRs, not comments               |
| [0002](0002-task-sheet-as-an-intercepting-route.md)   | The task sheet is an intercepting route              |
| [0003](0003-today-plan-and-subtasks.md)               | Today's plan, carry-over and subtasks                |
| [0004](0004-dates-as-yyyy-mm-dd-strings.md)           | Postgres dates stay `YYYY-MM-DD` strings             |
| [0005](0005-server-actions-check-the-session.md)      | Server Actions check the session themselves          |
| [0006](0006-database-connection-safety.md)            | Database connections cannot bypass RLS or TLS        |
| [0007](0007-optimistic-task-controls.md)              | Task controls update optimistically                  |
| [0008](0008-drag-between-priority-sections.md)        | Drag a task between priority sections                |
| [0009](0009-dashboard-shell-and-static-rendering.md)  | Dashboard shell, static rendering and layout details |
| [0010](0010-testing-strategy.md)                      | Testing strategy                                     |
| [0011](0011-pomodoro-timer.md)                        | Pomodoro timer                                       |
