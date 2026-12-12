# 0010. Testing strategy

- Status: accepted
- Date: 2026-12-12

## Context

Queries depend on RLS, triggers and `app_today()` in the database, which a mock cannot reproduce. Components should be tested without a database.

## Decision

- Database code (`src/lib/tasks/get-*`, `src/app/dashboard/tasks/actions.ts`, `src/db`) has integration tests (`*.integration.test.ts`, `pnpm test:integration`) against a Neon branch from `.env.integration`. Component tests mock those queries; they only feed the markup.
- Integration test files share one database, so they run one at a time (`fileParallelism: false`), with a 20s timeout because a suspended Neon compute needs a few seconds to wake up. "Today" in them comes from the database (Kyiv), not from the test machine.
- The app role cannot write `neon_auth."user"`, so `integration-fixtures.ts` creates test users as the owner. Tasks are created through `withClaims`, as the app does, because the insert trigger needs the claims. Cleanup matches users by the test e-mail domain, which also removes users left by a crashed run; their tasks go with them through `on delete cascade`.
- The mocks of `redirect()` and `notFound()` keep throwing, as the real ones do with internal Next.js errors, so the code under test still stops there and the error message can be asserted.
- An async Server Component is a plain async function: a test awaits it and renders the returned JSX.
- jsdom has no `matchMedia`; `vitest.setup.ts` stubs it because the shadcn sidebar reads it through `useIsMobile`.

## Consequences

Integration tests are slow and need network access to Neon; unit tests stay fast and offline.
