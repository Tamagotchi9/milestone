# 0009. Dashboard shell, static rendering and layout details

- Status: accepted
- Date: 2026-12-12

## Context

The app uses Cache Components: as much of each page as possible is in the static shell, and dynamic parts stream in behind Suspense. Several layout details depend on that or on facts the code cannot show.

## Decision

- `TaskPeek` opens the sheet at once; params and the task stream in behind Suspense, so the rest of the page stays in the static shell. `tasks/[id]/page.tsx` is not async for the same reason.
- Under a dynamic route like `/dashboard/tasks/[id]` the pathname is unknown at build time, so `usePathname` suspends. `NavLinksFallback` keeps the links in the static shell without an active one.
- A nav section stays active on its nested URLs (`/dashboard/tasks/<id>` keeps Today active); `/dashboard`, the parent of every route, matches only exactly. On mobile the sidebar is an overlay, so a link closes it.
- `UserMenuDropdown` opens to the right of the sidebar on desktop, where a collapsed sidebar is only 48px wide. `UserMenuSkeleton` has the size of the `UserMenu` button (`size="lg"`), so the footer does not jump when the session loads.
- `useIsMobile` returns false on the server, which cannot know the viewport, so the server renders the desktop layout.
- In production a server error reaches `dashboard/error.tsx` with a generic message and a digest that matches the full error in the server logs, so the page shows the digest.
- Radix sets `data-state` on the dropdown trigger, which in `TaskPriorityMenu` is the priority badge; the chevron rotates from that in CSS.
- The logo file is the wordmark with wide margins; `object-cover` crops them at the header height on the landing page.

## Consequences

A new client hook that reads the request (pathname, search params) under a dynamic route needs its own Suspense fallback.
