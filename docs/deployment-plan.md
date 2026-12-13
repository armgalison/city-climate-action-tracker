# Deployment plan

How I would run this application in production and let it grow. Nothing here is implemented yet, except the pull request checks. It follows what CityCatalyst already uses (Kubernetes on EKS, images in GHCR, migrations as a Job), so the team has one way to operate both.

## Target setup

```
Browser ── DNS + TLS ── Ingress ─┬─ /api → api    (NestJS, 2+ pods)  ──→ PostgreSQL (RDS, Multi-AZ)
                                 └─ /    → web    (static files, nginx)   │
                                              api ──→ Anthropic API       └─ daily snapshots, point-in-time recovery
```

- **One origin.** The session cookie needs the web app and the API on the same host, so the ingress routes by path.
- **API.** Stateless, so it scales by adding pods. It starts with 2 replicas, a disruption budget and a horizontal autoscaler on CPU.
- **Web.** Static files, with long caching for hashed assets. Move them to S3 and CloudFront when traffic justifies it.
- **Database.** Managed PostgreSQL in private subnets, not a pod: backups, failover and patching are not worth owning. Add RDS Proxy when the number of pods strains the connections.
- **Secrets.** AWS Secrets Manager, synced to the cluster. Pods read AWS through IAM roles, with no stored keys.
- **Infrastructure as code.** Terraform for the network, cluster and database. Helm or Kustomize for the workloads, with one overlay for each environment.

## CI/CD

1. **Pull request:** format, lint, types, unit tests, API tests on PostgreSQL, Playwright and a build (done). Add image and dependency scanning.
2. **Merge to `main`:** build one image for each app, tagged with the commit, push to GHCR and deploy to staging.
3. **Release tag:** promote the same image to production after approval. Nothing is rebuilt.
4. **Each deploy:** run the migrations as a Job, then a rolling update that stops when readiness fails. Migrations stay compatible with the previous version, so a rollback is only a redeploy of the old image.

GitHub Actions signs in to AWS with OIDC.

## Before the first production release

- Limit login attempts and imports, by address and by account. Both are unlimited today, and each import costs money.
- Split `/api/health`: it checks the database, so it suits readiness. As a liveness check it would restart healthy pods during a database outage.
- Connect to PostgreSQL over TLS. The configuration has no option for it yet.
- Choose a map provider with a service agreement, or host Nominatim and the tiles, and set `NOMINATIM_URL` and `VITE_TILE_URL`. The public servers of OpenStreetMap allow one search per second for the whole application, and the API enforces that in each process, so two pods could already exceed it.
- Decide whether `/api/docs` stays public. It reveals no secrets, but production may not need it.
- Replace the seeded admin with real accounts or the organization's single sign-on.
- Generate `JWT_SECRET` for each environment and set `NODE_ENV=production`, which makes the cookie `Secure`.

## Operations

- **Observability:** structured logs, OpenTelemetry traces and metrics. Alert on error rate, latency, database connections, and the failure rate and cost of imports.
- **LLM:** a spending limit, a version pinned by `ANTHROPIC_MODEL`, and a set of example passages that runs before the model or the prompt changes. The app keeps working when the provider is down; only the import is affected.
- **Recovery:** practice a database restore every quarter.

## Growth

| When                                  | Then                                                                  |
| ------------------------------------- | --------------------------------------------------------------------- |
| Cities manage their own data          | Permissions for each city, and an audit log of changes                |
| Whole documents are imported          | Store files in S3 and extract in a queue with workers                 |
| Many cities have maps                 | Move the map images from PostgreSQL to S3 and serve them from the CDN |
| Public traffic grows                  | Cache the public reads in the CDN and store the calculated progress   |
| The projection must be more realistic | Growth rates and inventories from CityCatalyst's Global API           |
