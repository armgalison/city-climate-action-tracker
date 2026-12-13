# City Climate Action Tracker

A web app where a city's climate team manages its climate actions and the public follows progress toward net zero.

> **Status:** project skeleton. The features are not implemented yet.

## Requirements

- Node.js 22 or later (developed on 24)
- Docker with the Compose plugin

## Run it

```bash
npm install
cp .env.example .env
npm run db:up
npm run db:migrate
npm run dev
```

Open http://localhost:5173. The API runs on http://localhost:3333/api, and `GET /api/health` confirms that it reaches the database.

To use the free-text import, set `ANTHROPIC_API_KEY` in `.env`. Everything else works without it.

If a port is already in use, change `API_PORT` or `DB_PORT` in `.env`.

## Check it

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build

npx playwright install chromium   # first time only
npm run test:e2e                  # needs the database running
```

## Layout

| Path        | Contents                                                   |
| ----------- | ---------------------------------------------------------- |
| `backend/`  | NestJS API on Fastify, with TypeORM and PostgreSQL         |
| `frontend/` | React app built with Vite and Tailwind CSS                 |
| `e2e/`      | Playwright tests                                           |
| `database/` | Docker Compose file and [instructions](database/README.md) |

[CONTEXT.md](CONTEXT.md) defines the domain terms. [AGENTS.md](AGENTS.md) holds the conventions and product rules.
