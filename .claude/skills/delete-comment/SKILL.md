---
name: delete-comment
description: Delete the comments still allowed by eslint-suppressions.json (or new ones in a path) by sorting each into Tautology, Stale, Excuse or Decision Record, then deleting it, filing a GitHub issue for an Excuse, or moving a Decision Record into docs/adr; ends by pruning the lint ratchet. Use when the user runs /delete-comment, asks to remove or clean up comments, or lint fails on local/no-comments.
argument-hint: '[path ...]'
---

# Delete comments

This repository bans comments (`local/no-comments` in `eslint.config.mjs`, decision in `docs/adr/0001-record-decisions-in-adrs-not-comments.md`). Comments that existed before the ban are counted per file in `eslint-suppressions.json`: lint fails on any comment over that count, and also while the file lists counts that no longer occur. This skill shrinks that file, or clears comments lint just reported, one batch at a time.

Scope: the paths given as arguments, or every file with a suppression when none are given. `src/components/ui` (shadcn) and `drizzle/` are outside the rule; leave them alone.

## 1. List the comments

Suppressed comments do not show in a normal lint run. Run ESLint with an empty suppressions file to see them all:

```bash
echo '{}' > "$TMPDIR/no-suppressions.json"
pnpm exec eslint ${ARGS:-.} --suppressions-location "$TMPDIR/no-suppressions.json" -f json > "$TMPDIR/comments.json"
```

Read each reported comment together with the code around it: the category depends on the code, not on the comment alone.

## 2. Sort each comment into one category

| Category        | It is this when                                                                                                                                                                                                | Example from this repo                                                                                                              |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Tautology       | It says what the code, a name, a test title or the README already says.                                                                                                                                        | `// Default branch: no overrides` above `if (branch.isDefault) return {}`                                                           |
| Stale           | It describes code, a file or a behaviour that is no longer there, or is a scaffold placeholder.                                                                                                                | `/* config options here */` in `next.config.ts`                                                                                     |
| Excuse          | It explains why a shortcut is acceptable: a workaround that a better design would not need, and that the next change is likely to copy.                                                                        | `// A malformed id has none: the sheet already shows not-found for it through getTask.` (a query validating what its caller should) |
| Decision Record | It records a non-obvious reason: a library or platform constraint, a product rule, a security or data-integrity choice, an accessibility choice. Deleting it would let someone "simplify" the code into a bug. | `// pg silently falls back to PG* variables, which could bypass RLS.`                                                               |

When unsure between Tautology and Decision Record, ask: would a competent reader of this file get it wrong without the comment? Yes means Decision Record. When unsure between Decision Record and Excuse, ask: is the constraint outside our code (library, platform, product)? Yes means Decision Record; a constraint our own code created means Excuse.

Show the user the table of comments with categories before changing anything, and let them correct it.

## 3. Act on each category

- **Tautology, Stale**: delete.
- **Excuse**: delete, and file one GitHub issue per shortcut (several comments about the same shortcut share an issue). Title: what to fix, in the imperative. Body: where the shortcut is (file and function), what the comment said, why it is a shortcut, and a proposed fix. Show the user every title and body and wait for approval before `gh issue create --repo Tamagotchi9/milestone --title ... --body-file ...`. If `gh auth status` fails, ask the user to run `! gh auth login`.
- **Decision Record**: delete, and move the reason into `docs/adr`. Add it to the record of its area if one exists (see `docs/adr/README.md`); otherwise copy `docs/adr/template.md` to the next number and add it to the index. Write the reason, not the code: name the files and functions so a search finds the record, and keep each claim true to the current code.

## 4. Delete the comments

The helper deletes every reported comment that sits on its own lines, including JSX `{/* */}` blocks, and lists inline comments (after code on the same line), which you remove by hand:

```bash
node .claude/skills/delete-comment/scripts/strip-comments.mjs [path ...] < "$TMPDIR/comments.json"
```

Then format the touched files: `pnpm prettier --write <files> docs/adr`.

## 5. Tighten the ratchet and verify

```bash
pnpm lint:prune   # lowers the counts in eslint-suppressions.json
pnpm lint
pnpm typecheck
pnpm test
```

Run `pnpm test:integration` too when database code changed. Do not hand-edit `eslint-suppressions.json`, and never raise a count to make lint pass.

## 6. Report

Tell the user how many comments went in each category, how many lines were deleted, which ADRs changed, and the issue links. Commit the code, the ADRs and `eslint-suppressions.json` together.
