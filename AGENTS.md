# City Climate Action Tracker

City Admins maintain cities and their climate actions. Public Viewers follow each city's progress toward net zero. The project answers a time-boxed hiring exercise (about 4 hours), so prefer the smallest design that is easy to explain.

npm workspaces: `backend/` (NestJS 12, Fastify, TypeORM, PostgreSQL), `frontend/` (React, Vite, React Router, Tailwind, i18next), `e2e/` (Playwright). `database/` holds the Docker Compose file.

`docs/adr/` explains the decisions that look odd: the on-track rule, the absence of DDD layers, the session cookie and the city map. Read the relevant one before changing any of them.

`docs/gpc-inventory-plan.md` plans the next phase, yearly emission inventories based on the GPC. None of it is built, and its decisions need the project owner's confirmation first.

Before naming anything in the domain, read `CONTEXT.md`: code, API and UI use its terms. To run or reset the database, read `database/README.md`.

## Language

Write everything in English: code, comments, docs, commits and test names. Portuguese appears only in `frontend/src/i18n/locales/pt-BR/`.

## Definition of done

`npm run format:check && npm run lint && npm run typecheck && npm test && npm run build` passes from the root. A backend change also passes `npm run test:api`, and a change to a user flow passes `npm run test:e2e`; both need the database running.

## Dependencies

- Pin every dependency to an exact version (`1.2.3`), in `dependencies` and `devDependencies` of every workspace. `.npmrc` makes `npm install <package>` do it; write the exact version when you edit a `package.json` by hand.
- A new dependency, and any version change, patch included, needs the project owner's approval first. Say what changes and why, then wait. This covers `npm update`, `npm audit fix` and regenerating `package-lock.json`.
- Install with `npm ci`, which follows the lockfile. Commit `package-lock.json` with the `package.json` that it belongs to.

## Product rules

These are agreed with the project owner. The API enforces them; the forms repeat the validation for quick feedback.

**Progress**

- `projected(year) = max(0, baseline − annual reductions of the actions effective by that year)`. There is no emissions growth.
- An action is effective from its start year. A `planned` action is effective from next year at the earliest, because it cannot have reduced anything yet.
- A city is on track (green) only when its projected emissions are zero in the target year. Otherwise it is off track (red), and the UI shows the gap.
- The projection runs from the current year to the target year.
- The dashboard shows total reductions against the baseline, split by sector and by status.
- Reference case: in 2026, Greenville projects 435,000 t for 2026 and 372,000 t for 2027 to 2035, so it is off track.

**Validation**

- Baseline emissions and annual reduction are greater than zero.
- The target year is later than the current year when saved.
- A `completed` action cannot start in the future.
- A `planned` action may have a past start year. The sample data has one.

**Access**

- One seeded City Admin manages every city. Reading is public; writing needs a session.
- The session is a JWT in an `httpOnly`, `SameSite=Lax` cookie that lasts 8 hours, with no refresh token.
- Cities can be created and edited. Deleting a city is out of scope.

**Import from free text**

- The LLM returns an action draft. The admin reviews and edits it, and only then is it saved through the normal create endpoint.
- A fact missing from the text stays `null` and the form highlights it. The model never estimates a number.
- Without `ANTHROPIC_API_KEY` the app runs, and only the import reports that it is unavailable.

**Maps**

- The admin finds the city in OpenStreetMap and frames it. An image of that view is saved with the city, and the public list and the city pages show it.
- A map is optional: a city can be saved without one when the search is down, and the UI shows a placeholder.
- Follow the [search](https://operations.osmfoundation.org/policies/nominatim/) and [tile](https://operations.osmfoundation.org/policies/tiles/) policies: search only on request, never while the person types; fetch only the tiles on the screen; keep the credit visible.

**Routes**: `/` (cities), `/cities/:slug` (dashboard), `/login`, `/admin/cities`, `/admin/new-city`, `/admin/cities/:slug`, `/admin/cities/:slug/edit`.

**Seed**: the admin (credentials from the environment), Greenville from the exercise (off track) and a clearly fictional city that is on track.

## Backend

- `core/` is app-wide infrastructure (environment, database, LLM), imported once by `AppModule`. `shared/` holds stateless services that several features reuse; a feature imports `SharedModule` to get them. `modules/<feature>/` follows the Nest feature-module layout: controller, service, `dto/`, `entities/`.
- Business rules go in pure functions or classes inside their feature module, tested without Nest or a database.
- Packages are ESM: relative imports end in `.js`.
- Read the environment through `EnvService`. Declare new variables in `core/config/env.ts` and `.env.example`.
- Get the current year from `ClockService`, so tests can pin it.
- `class-validator` validates HTTP DTOs. Zod validates the LLM output and the environment.
- Every schema change is a migration: `npm run migration:generate -w backend -- src/database/migrations/<Name>`. The TypeORM CLI reads the compiled `dist/`, so use the npm scripts, which build first. List each new entity and migration in `database/data-source-options.ts`.
- Every route needs a session unless it is marked `@Public()`.
- Document each route for `/api/docs`: `@ApiOperation`, the success type and `@ApiErrors`. The Swagger CLI plugin is off, because the tests do not compile through the Nest CLI, so each field of a DTO or response needs `@ApiProperty`. `test/openapi.api-spec.ts` fails when a route has no docs.
- An error that the UI explains to the user has a code from `shared/errors/api-errors.ts`.
- `test/` boots the whole API against PostgreSQL, in a database that it drops and recreates. The year is pinned to 2026.
- Call the LLM with `AiService` from `@nestjs/ai`. Tests use `FakeModel` from `@nestjs/ai/testing`; a running app never uses a fake.

## Frontend

- Feature-based structure: `features/<name>/{components,hooks,services,types}` with a public `index.ts`. Create a folder when it gets its first file.
- `test/renderApp.tsx` renders the whole app on a fake API. Prefer page tests with it over tests of single components.
- Show a query through `QueryView` and a failed request through `ErrorAlert`.
- End-to-end tests run on ports and a database of their own. Create a city for each test that writes, and answer `/api/action-drafts`, `/api/places` and the map tiles with `page.route`. No test calls OpenStreetMap.
- Green and red mean on track and off track only. Every chart mark uses the `series` color.
- `components/ui/` is generic; `components/shared/` knows this app; `pages/` only compose features.
- Components never fetch: component → hook (TanStack Query) → service → `apiClient`.
- Use function declarations, `type` over `interface`, and `@/` imports across folders.
- TanStack Query holds server state and React Hook Form with Zod holds form state. Add no global store.
- Every visible string goes through `t()`, with the key in both locale files.
- The browser calls `/api` on its own origin, through the Vite proxy in development.

## Gotchas

- TypeScript stays on 6.0: the Nest CLI and `@nestjs/swagger` do not support 7 yet. oxlint does not depend on the installed version.
- If `/api` answers something odd, another program may own `API_PORT`. Change it in `.env`.
