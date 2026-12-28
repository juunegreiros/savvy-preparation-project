# savvy-preparation-project

A Next.js app with a Postgres database. The page has one heading today.

## What you need

- Node.js 24
- Docker, for the local database

## Start

1. Install the packages: `npm ci`
2. Create the local settings: `cp .env.example .env.local`, then change the password in both lines.
3. Start the database: `npm run db:up`
4. Start the app: `npm run dev`, then open http://localhost:3000

## Commands

| What | Command |
|---|---|
| Check the code style | `npm run lint` |
| Check the types | `npm run typecheck` |
| Run the tests | `npm test` |
| Build | `npm run build` |
| Stop the database, keep the data | `npm run db:down` |
| Create the database again from `db/schema.sql` and `db/seed.sql`, delete all local data | `npm run db:reset` |
