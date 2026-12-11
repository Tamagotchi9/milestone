-- Day planning, step 1 of 2 (expand). A task belongs to the day it is planned
-- for, and is either done (completed_at is set) or not. The old status column
-- stays until the app that reads it is gone from production; step 2 drops it.

-- The app's day is the user's day in Kyiv, not the UTC day of the server.
-- One place for it: column defaults and the app's queries both call this.
create or replace function public.app_today()
returns date
language sql
stable
security invoker
set search_path = ''
as $$
  select (now() at time zone 'Europe/Kyiv')::date;
$$;

alter table public.tasks
  add column planned_for date not null default public.app_today(),
  add column completed_at timestamptz;

-- Backfill without touching updated_at: the trigger would set it to now()
-- for every row, which would erase when each task last really changed.
alter table public.tasks disable trigger tasks_set_updated_at;

-- created_at is nullable; such a task keeps the default, today.
update public.tasks
set
  planned_for = coalesce((created_at at time zone 'Europe/Kyiv')::date, planned_for),
  completed_at = case when status = 'completed' then coalesce(updated_at, now()) end;

alter table public.tasks enable trigger tasks_set_updated_at;

-- The today view reads one user's tasks by day.
create index tasks_user_planned_for_idx on public.tasks (user_id, planned_for);
