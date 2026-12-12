# 0005. Server Actions check the session themselves

- Status: accepted
- Date: 2026-12-12

## Context

The auth proxy (`src/proxy.ts`) redirects signed-out requests to the sign-in page with a 307. The client calls a Server Action with `fetch`, which cannot follow that redirect, so the user would see a generic error.

## Decision

`proxy` lets requests with the `next-action` header through. Every action goes through `withUserDb`, which checks the session and calls `redirect('/auth/sign-in')` itself, and RLS limits the rows the transaction can touch.

## Consequences

A Server Action that does not use `withUserDb` would run without a session check. Database access must always go through `withUserDb`.
