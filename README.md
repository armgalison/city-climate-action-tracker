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

Open http://localhost:5173. The API runs on http://localhost:3333/api, with interactive docs at http://localhost:3333/api/docs.

The seed creates two cities and a City Admin, `admin@example.com` with the password `climate-admin`. Change them with `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`.

To use the free-text import, set `ANTHROPIC_API_KEY` in `.env`. Everything else works without it.

The city search and the maps come from OpenStreetMap and need internet access, but no key. See [Maps](#maps) before you use them beyond local development.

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

The docs at `/api/docs` describe every field, limit and error, and can call the API: sign in there with `POST /auth/login` and the other calls use that session. The OpenAPI document is at `/api/docs-json`.

| Route                                     | Purpose                                              |
| ----------------------------------------- | ---------------------------------------------------- |
| `POST /auth/login`, `POST /auth/logout`   | Start and end the admin session                      |
| `GET /auth/me`                            | The signed-in admin                                  |
| `GET /cities`, `GET /cities/:slug`        | Cities (public)                                      |
| `GET /cities/:slug/map`                   | Map image of a city, a PNG (public)                  |
| `GET /places?q=`                          | Find a city in OpenStreetMap                         |
| `POST /cities`, `PUT /cities/:slug`       | Create and edit a city                               |
| `GET /cities/:slug/progress`              | Projection, breakdowns and on-track verdict (public) |
| `GET /cities/:slug/actions`               | Climate actions (public)                             |
| `POST /cities/:slug/actions`              | Add a climate action                                 |
| `PUT`, `DELETE /cities/:slug/actions/:id` | Edit and remove a climate action                     |
| `POST /action-drafts`                     | Extract an action draft from `{ "text": "…" }`       |

## Maps

An admin finds a city in OpenStreetMap, frames its map and saves it. The API keeps an image of that map, so public pages make no request to OpenStreetMap. The seeded cities start without a map: add one with "Edit city". [ADR 0004](docs/adr/0004-the-city-map-is-an-image-drawn-in-the-browser.md) explains the design.

The default servers run on donations and have strict policies for [search](https://operations.osmfoundation.org/policies/nominatim/) and for [tiles](https://operations.osmfoundation.org/policies/tiles/). In short: at most one search per second for the whole application, no search while typing, an identifying user agent, visible credit, and no bulk download. They give no guarantee of service. Whoever runs this application is responsible for following them.

To use other servers, change `NOMINATIM_URL` and `VITE_TILE_URL` in `.env`. The tile server must send CORS headers. `VITE_TILE_URL` is read when the web app is built.

## Layout

| Path        | Contents                                                   |
| ----------- | ---------------------------------------------------------- |
| `backend/`  | NestJS API on Fastify, with TypeORM and PostgreSQL         |
| `frontend/` | React app built with Vite and Tailwind CSS                 |
| `e2e/`      | Playwright tests                                           |
| `database/` | Docker Compose file and [instructions](database/README.md) |

[WRITEUP.md](WRITEUP.md) describes the workflow and the [deployment plan](docs/deployment-plan.md). The [GPC inventory plan](docs/gpc-inventory-plan.md) is the proposed next phase. [docs/adr](docs/adr) explains the decisions that may surprise you. [CONTEXT.md](CONTEXT.md) defines the domain terms. [AGENTS.md](AGENTS.md) holds the conventions and product rules.
