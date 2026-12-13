# Database

PostgreSQL 17 for local development, run with Docker Compose.

## Run it

You need Docker with the Compose plugin. From the repository root:

```bash
cp .env.example .env   # first time only
npm run db:up          # starts PostgreSQL and waits until it is healthy
npm run db:migrate     # applies pending migrations
npm run db:seed        # adds the sample cities and the City Admin
```

| Command              | What it does                                                  |
| -------------------- | ------------------------------------------------------------- |
| `npm run db:up`      | Start the database                                            |
| `npm run db:down`    | Stop it and keep the data                                     |
| `npm run db:reset`   | **Delete all data** and start with an empty database          |
| `npm run db:migrate` | Build the backend and apply pending migrations                |
| `npm run db:seed`    | Add the sample cities if missing and set the admin's password |

After `db:reset`, run `db:migrate` and `db:seed` again.

To use Docker Compose directly, without npm:

```bash
docker compose --env-file .env -f database/docker-compose.yml up -d --wait
```

## Connect to it

The settings come from the `DB_*` variables in the root `.env`. With the defaults:

```bash
psql postgresql://climate:climate@localhost:5433/climate_tracker
```

No `psql` installed? Use the one in the container:

```bash
docker compose --env-file .env -f database/docker-compose.yml exec postgres psql -U climate climate_tracker
```

## Troubleshooting

- **Port already in use**: change `DB_PORT` in `.env`, then run `npm run db:up` again.
- **Password rejected after changing `DB_USER`, `DB_PASSWORD` or `DB_NAME`**: PostgreSQL reads them only when it creates its volume. Run `npm run db:reset`, which deletes the data.
