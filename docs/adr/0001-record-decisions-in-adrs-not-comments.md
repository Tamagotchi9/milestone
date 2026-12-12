# 0001. Record decisions in ADRs, not comments

- Status: accepted
- Date: 2026-12-12

## Context

Comments in the code had drifted into four kinds: ones that repeat the code, ones that describe code that has since changed, ones that excuse a shortcut so it gets copied, and a minority that record a real, non-obvious decision. Only the last kind is worth keeping, and it is easier to keep current, review and find in one place than spread over files.

## Decision

- `local/no-comments` (in `eslint.config.mjs`) fails lint on any comment. Tool directives stay allowed: `eslint-*`, `@ts-*`, `@vitest-environment`, `prettier-ignore`, `/// <reference>`, `#__PURE__`.
- A decision goes into a record in `docs/adr`. A comment that covers for a shortcut becomes a GitHub issue to fix the shortcut. A comment that repeats the code or is out of date is deleted.
- Existing comments are a ratchet: `eslint-suppressions.json` lists how many each file may still have. ESLint fails on a new comment, and also while the file lists suppressions that no longer occur, so `pnpm lint:prune` must lower the count whenever comments go.
- `src/components/ui` (shadcn) and `drizzle/` (SQL migrations) are out of scope: re-adding a shadcn component overwrites its file, and applied migrations do not change.
- The `/delete-comment` skill (`.claude/skills/delete-comment`) repeats the process.

## Consequences

The reason behind a line of code is one search away instead of next to it, so records must name the files and functions they are about. Code that needs a comment to be understood is a signal to rename or extract instead.
