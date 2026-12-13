# City Climate Action Tracker

A web app where a city's climate team manages its climate actions and the public follows progress toward net zero.

![A City Admin signs in, creates a city with its map, adds one climate action by hand and imports another from a text. The public page then shows the city on track.](docs/images/demo.gif)

The emissions and actions in the demo are invented. The import is a real answer of the model: the text gives no reduction, so that field stays empty for the admin. Map © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.

## Default sign-in

| Email               | Password        |
| ------------------- | --------------- |
| `admin@example.com` | `climate-admin` |

`npm run db:seed` creates this City Admin. It is for local use only: to change it, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` before you run the seed. The public pages need no sign-in.

## Run it for the first time

You need:

- [Node.js](https://nodejs.org) 22 or later (developed on 24)
- [Docker](https://docs.docker.com/get-started/get-docker/) with the Compose plugin, running
- The free ports 5173 (web app), 3333 (API) and 5433 (database)

Run every command from the root of the repository.

1. **Install the dependencies**, in the exact versions of the lockfile:

   ```bash
   npm ci
   ```

2. **Create your settings.** The defaults work as they are:

   ```bash
   cp .env.example .env
   ```

   To try the free-text import, set `ANTHROPIC_API_KEY` in `.env`. Everything else works without it.

3. **Start the database.** The first time, Docker downloads PostgreSQL:

   ```bash
   npm run db:up
   ```

4. **Create the tables:**

   ```bash
   npm run db:migrate
   ```

5. **Add the sample data**, two cities and a City Admin:

   ```bash
   npm run db:seed
   ```

6. **Start the API and the web app**, and leave this terminal open:

   ```bash
   npm run dev
   ```

7. **Check that it works.** Open http://localhost:5173: Greenville is off track and Exampleville is on track. Then choose **City Admin** and sign in with the [default account](#default-sign-in).

| Address                        | What it is           |
| ------------------------------ | -------------------- |
| http://localhost:5173          | Web app              |
| http://localhost:3333/api/docs | Interactive API docs |

The sample cities have no map yet. To add one, sign in, open the city and choose **Edit city**. The search and the maps come from OpenStreetMap and need internet access, but no key. See [Maps](#maps) before you use them beyond local development.

### The next times

```bash
npm run db:up
npm run dev
```

`Ctrl+C` stops the app, and `npm run db:down` stops the database and keeps its data. After you pull new code, run `npm ci` and `npm run db:migrate` first.

### If something goes wrong

- **Docker does not answer:** start Docker and run `npm run db:up` again.
- **A port is already in use:** for the API or the database, change `API_PORT` or `DB_PORT` in `.env` and run the command again. The web app always uses 5173, so stop the program that holds it.
- **The page opens but shows no cities:** open http://localhost:3333/api/health. If it does not answer `{"status":"ok"}`, check the API messages in the terminal and that the database is running.
- **A table does not exist, or the sign-in fails:** run `npm run db:migrate` and `npm run db:seed`. The seed also sets the admin's password to the `ADMIN_PASSWORD` in `.env`.
- **Start again from zero:** `npm run db:reset` **deletes all data**. Then repeat steps 4 and 5.

[database/README.md](database/README.md) has more about the database.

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
