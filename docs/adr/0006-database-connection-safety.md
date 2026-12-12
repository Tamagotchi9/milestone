# 0006. Database connections cannot bypass RLS or TLS

- Status: accepted
- Date: 2026-12-12

## Context

The app connects as `authenticated_backend`, which is subject to RLS. Two library defaults could weaken that: pg falls back to `PG*` environment variables when no connection string is given, and pg v9 will weaken `sslmode=require`, which Neon URLs carry, to libpq semantics (no certificate verification).

## Decision

- `src/db/index.ts` throws when `DATABASE_AUTHENTICATED_URL` is not set instead of letting pg fall back to `PG*` variables, which could point at a role that bypasses RLS.
- `withVerifiedTls` (`src/db/connection-string.ts`) pins full certificate verification.
- `vitest.integration.setup.ts` refuses to run when `.env.integration` points at the same host as `.env`, so integration tests never touch production.

## Consequences

A missing variable fails at startup, not at the first query.
