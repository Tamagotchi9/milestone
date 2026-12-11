begin;

create extension if not exists pgtap;

-- Rolled back with the test; lets the owner run as the app role below.
grant authenticated to current_user with inherit false, set true;

select plan(4);

select is(
  public.app_today(),
  (now() at time zone 'Europe/Kyiv')::date,
  'app_today() is the current date in Kyiv'
);

insert into neon_auth."user" (id, name, email, "emailVerified")
values ('00000000-0000-0000-0000-000000000501', 'One', 'day-planning-one@example.com', true);

set local role authenticated;
set local "request.jwt.claims" = '{"sub":"00000000-0000-0000-0000-000000000501"}';

insert into public.tasks (id, title)
values ('10000000-0000-0000-0000-000000000501', 'Planned by default');

select is(
  (select planned_for from public.tasks where id = '10000000-0000-0000-0000-000000000501'),
  public.app_today(),
  'a new task is planned for today'
);

select is(
  (select completed_at from public.tasks where id = '10000000-0000-0000-0000-000000000501'),
  null,
  'a new task is not completed'
);

update public.tasks
set completed_at = now()
where id = '10000000-0000-0000-0000-000000000501';

select is(
  (select completed_at from public.tasks where id = '10000000-0000-0000-0000-000000000501'),
  now(),
  'the app role can mark its task completed'
);

select * from finish();

rollback;
