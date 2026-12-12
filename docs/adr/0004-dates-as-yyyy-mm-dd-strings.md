# 0004. Postgres dates stay `YYYY-MM-DD` strings

- Status: accepted
- Date: 2026-12-12

## Context

A Postgres `date` has no time zone. node-postgres turns a raw `date` into a JS `Date` at midnight in the server's time zone, and `new Date('YYYY-MM-DD')` parses as UTC midnight, which shows as the previous day in time zones behind UTC.

## Decision

- Dates cross the database boundary as `YYYY-MM-DD` strings: Drizzle columns use `mode: 'string'`, and `getTodayTasks` reads `app_today()` with `::text`.
- `formatDeadline` formats a deadline by splitting the string, without `new Date()`.
- `formatDay` reads and formats a day as UTC midnight, so no time zone can shift it.

## Consequences

Date arithmetic happens in SQL, not in JS. A new date column or query must keep the string form.
