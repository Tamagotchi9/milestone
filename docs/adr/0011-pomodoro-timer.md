# 0011. Pomodoro timer

- Status: accepted
- Date: 2026-12-13

## Context

The focus timer runs 4 × 25 min focus with 5 min breaks and a 20 min long break by default, keeps going while the user moves around the dashboard, and counts focus sessions per task. Browsers throttle timers in background tabs, a tab can be closed mid-session, and two tabs can be open at once. `pomodoro_sessions` comes from the Nuxt app with `running`/`paused` rows that a closed tab could leave behind, and its `pomodoro_stats()` counts the day in UTC.

## Decision

- The phase logic is a pure state machine in `src/lib/pomodoro/cycle.ts`: it takes `now` as an argument and has no side effects. Types live in `src/types/pomodoro.ts`.
- Time is read from timestamps: a running phase stores `endsAt`, and `remainingMs` is `endsAt - now`. The 250 ms interval in `PomodoroRuntime` only redraws, so a throttled tab still shows and finishes on time.
- State lives in a module store, `src/lib/pomodoro/store.ts`, read through `useSyncExternalStore` in `usePomodoro`. The server snapshot is the default state with `hydrated: false`, so hydration never mismatches. `PomodoroMiniTimer` stays hidden until hydrated. State and settings go to `localStorage`, and a `storage` event loads them in other tabs.
- A finished phase moves to the next one in `idle`, and the next phase waits for a press of start, so a break is not lost while the user is away.
- Only finished focus sessions are written, by `recordFocusSession` in `src/app/dashboard/pomidoro/actions.ts`: `completed` at the end of the phase, `abandoned` on skip or reset after at least 60 s. No `running` row is ever left behind. The client makes the row id when the focus starts and the insert does nothing on conflict, so two tabs or a retry give one row. The server sets `completed_at` and derives `started_at` from `actual_seconds`, so the client's clock is not trusted. A task deleted meanwhile becomes a null `task_id` through a subquery instead of failing the foreign key.
- Today's stats (`getTodayFocusStats`) count from the start of the Kyiv day (`app_today()`), in a form that uses `pomodoro_sessions_user_completed_at_idx`. `pomodoro_stats()` is not used: it counts in UTC and updates rows.
- The chime is made with Web Audio on the start click (`primeChime`), because autoplay rules block sound that no gesture started. Notifications are asked for on the same click and share one `tag`, so two tabs show one.

## Consequences

Settings are per browser. Two open tabs both play the chime. Switching the task mid-session keeps the timer and the session as they are, so the whole session counts for the task selected when it ends. `pomodoro_stats()` and `was_completed` can be dropped once `main` stops reading them (expand → deploy → contract).
