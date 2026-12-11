-- Day planning, step 2 of 2 (contract). completed_at replaced the status
-- column in 0003, and no deployed code reads status any more. Apply this only
-- after the code without status is live on production: Drizzle lists every
-- schema column in select(), so older code would fail on a missing column.
alter table public.tasks drop column status;

drop type public.tasks_status;
