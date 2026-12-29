# savvy-preparation-project

A Next.js app where a financial advisor fills in their onboarding, step by step.

@.agents/AGENTS.md

## Profile

| Key | Value | Meaning |
|---|---|---|
| `github_repo` | `juunegreiros/savvy-preparation-project` | The only repository agents push to. The remote with this URL is `<remote>` in the rules |
| `id_prefix` | task | Ticket ids: `task-1`, `task-2` (there is no Linear team) |
| `linear_project` | None | Where this repo's tickets go |
| `base_branch` | main | Where worktrees start and PRs go |
| `install_command` | `npm ci` | Installs dependencies in a new worktree |
| `check_command` | `npm run lint && npm run typecheck && npm test && npm run build` | Must pass before every commit |
| `commit_format` | `type(scope): summary (<ID>)` | Commit message |
| `output_language` | English | Language of what agents write for people |
| `workflow_folder` | `~/code/workflow/workflow-savvy-preparation-project/` | Specs, answers and reviews |
| `skill_levels` | Mid-level developer | Who the Learnings part of a review is written for: how much each explanation says, never which topics it has |
| `ui_library` | `@toraline.tech/ui` and `@toraline.tech/tokens` | Components and token classes to use first |

## Stack
Next.js 16 with the App Router in `app/`, React 19, TypeScript 5 in strict mode. Styles: Tailwind CSS 4 with `@toraline.tech/ui` and `@toraline.tech/tokens`, light theme only. Data: Postgres 17 in Docker, read and written with Drizzle ORM (`getDatabase()` in `lib/db/client.ts`) on a `pg` pool, checked with `zod` in the form and in the API, and kept in the browser by TanStack Query (`components/providers.tsx`). PDFs: `pdf-lib` makes the forms on the server (`lib/forms/make-pdf.ts`), and `react-pdf` shows them in the browser (`components/documents/pdf-reader.tsx`). Installed and not used yet: `drizzle-zod`. Tests: Vitest 5 and Testing Library. npm. Node 24.

## Commands
| What | Command |
|---|---|
| Install | `npm ci` |
| Start the database | `npm run db:up` |
| Update the tables after a change in `lib/db/schema.ts` | `npm run db:push` (keeps the data, asks before it deletes any) |
| Create the database again, with the tables and the seed data | `npm run db:reset` (deletes all local data) |
| Run | `npm run dev` (http://localhost:3000) |
| Test | `npm test` |
| Check | `npm run lint && npm run typecheck && npm test && npm run build` |

## Gotchas
- A new worktree has no `.env.local`, because git ignores it. Copy it from the main checkout, or `npm run db:up` and every query fail.
- All worktrees share one database: the name in `compose.yaml` is fixed, and it uses port 5434. `npm run db:push` and `npm run db:reset` use the schema and the seed of the worktree they run in.
- There are no migration files. The tables are in `lib/db/schema.ts`, and `npm run db:push` changes the local database to match. drizzle-kit reads that file without Next.js, so its imports are relative, not `@/`.
- The Drizzle documentation site shows version 1.0. This repo has 0.45, the stable one: import `drizzle` from `drizzle-orm/node-postgres`, and the zod helpers from `drizzle-zod` (not `drizzle-orm/zod`).
- Node runs `lib/db/seed.ts` without Next.js, so its imports use a relative path with `.ts`, not `@/`.
- `cacheComponents` is on (`next.config.ts`). A page that reads the database at request time does it in a component inside `<Suspense>`, after `await connection()` from `next/server`, or after it reads the cookies.
- With `cacheComponents`, Next.js keeps the last pages in the document, hidden, with what was typed in them. A test in a browser must look only for visible elements.
- All 4 imports in `app/globals.css` must stay, in this order. Without the third, the components have no style. The fourth, `app/theme.css`, gives the tokens the colors of the app, so it comes last.
- Tests are found only in `app/`, `components/` and `lib/` (`vitest.config.mts`). `*.test.ts` runs in Node, `*.test.tsx` in a simulated browser page. Data and helpers for tests are in `testing/`.
- `react-pdf` works only in a browser. Import `pdf-reader.tsx` with `dynamic(..., { ssr: false })`, and replace it with a fake one in a test, because the simulated browser can't draw. To check the text of a PDF in a test, use `testing/read-pdf-text.ts`.
- Embed a font in a PDF without `subset: true`. With it, `pdf-lib` leaves some letters out of the page, and the text read back from the file still looks right.
- `npm run build` needs internet access, because `next/font` downloads Inter and Libre Caslon Text (`app/fonts.ts`).
- The Next.js blocks at the end of this file are written by `next dev`. Leave them.

## Rules for this repo only
- None

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
