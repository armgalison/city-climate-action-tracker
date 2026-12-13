# City Climate Action Tracker

A web app where a city's climate team manages its climate actions and the public follows progress toward net zero.

## Requirements

- Node.js 22 or later (developed on 24)
- Docker with the Compose plugin

## Run it

```bash
npm install
cp .env.example .env
npm run db:up
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:5173. The API runs on http://localhost:3333/api, and `GET /api/health` confirms that it reaches the database.

The seed creates two cities and a City Admin, `admin@example.com` with the password `climate-admin`. Change them with `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`.

To use the free-text import, set `ANTHROPIC_API_KEY` in `.env`. Everything else works without it.

If a port is already in use, change `API_PORT` or `DB_PORT` in `.env`.

## Check it

```bash
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build

# These need the database running. They use their own databases, never yours.
npm run test:api
npx playwright install chromium   # first time only
npm run test:e2e
```

## API

All paths start with `/api`. Reading is public; the other routes need the session cookie that the login sets.

| Route                                     | Purpose                                              |
| ----------------------------------------- | ---------------------------------------------------- |
| `POST /auth/login`, `POST /auth/logout`   | Start and end the admin session                      |
| `GET /auth/me`                            | The signed-in admin                                  |
| `GET /cities`, `GET /cities/:slug`        | Cities (public)                                      |
| `POST /cities`, `PUT /cities/:slug`       | Create and edit a city                               |
| `GET /cities/:slug/progress`              | Projection, breakdowns and on-track verdict (public) |
| `GET /cities/:slug/actions`               | Climate actions (public)                             |
| `POST /cities/:slug/actions`              | Add a climate action                                 |
| `PUT`, `DELETE /cities/:slug/actions/:id` | Edit and remove a climate action                     |
| `POST /action-drafts`                     | Extract an action draft from `{ "text": "…" }`       |

## Layout

| Path        | Contents                                                   |
| ----------- | ---------------------------------------------------------- |
| `backend/`  | NestJS API on Fastify, with TypeORM and PostgreSQL         |
| `frontend/` | React app built with Vite and Tailwind CSS                 |
| `e2e/`      | Playwright tests                                           |
| `database/` | Docker Compose file and [instructions](database/README.md) |

[WRITEUP.md](WRITEUP.md) describes the workflow and the [deployment plan](docs/deployment-plan.md). [docs/adr](docs/adr) explains the decisions that may surprise you. [CONTEXT.md](CONTEXT.md) defines the domain terms. [AGENTS.md](AGENTS.md) holds the conventions and product rules.
