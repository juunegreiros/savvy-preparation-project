# savvy-preparation-project

A Next.js app with a Postgres database, for the onboarding of a financial advisor.

## What you need

- Node.js 24
- Docker, for the local database

## Start

1. Install the packages: `npm ci`
2. Create the local settings: `cp .env.example .env.local`, then change the password in both lines.
3. Create the database, the tables and the sample data: `npm run db:reset`
4. Start the app: `npm run dev`, then open http://localhost:3000

## Commands

| What | Command |
|---|---|
| Check the code style | `npm run lint` |
| Check the types | `npm run typecheck` |
| Run the tests | `npm test` |
| Build | `npm run build` |
| Start the database | `npm run db:up` |
| Stop the database, keep the data | `npm run db:down` |
| Update the tables after a change in `lib/db/schema.ts`, keep the data | `npm run db:push` |
| Create the database again from `lib/db/schema.ts` and `lib/db/seed.ts`, delete all local data | `npm run db:reset` |
