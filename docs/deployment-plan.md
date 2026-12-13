# Deployment plan

How a change reaches production, and what production looks like. It is a plan: today the repository only runs the automated checks of a pull request ([ci.yml](../.github/workflows/ci.yml)).

## From a pull request to production

```
Pull request ──→ QA tenant ──→ Second review ──→ main ──→ Freeze version ──→ Stage tenant ──→ Production
 1 developer      manual test    and merge                  action: tag,       everyone tests   action: API,
 + AI review      of one change                             images, deploy     the release      web app, CDN
```

| Tenant     | Holds                             | Updated by                          | Tested by                               |
| ---------- | --------------------------------- | ----------------------------------- | --------------------------------------- |
| QA         | One approved pull request         | The approval of the pull request    | A stakeholder, who can be the developer |
| Stage      | The frozen version of the release | The **Freeze version** action       | Everyone, for the whole sprint or week  |
| Production | A version accepted on stage       | The **Deploy to production** action | Automated health and smoke checks       |

Each tenant is an isolated copy of the application, with its own database, secrets and address. No tenant receives production data.

### 1. Review the pull request

- **No pull request is merged without passing the tests.** They run when a pull request is opened, when a draft becomes ready for review, and again on every new commit. A draft does not run them and cannot be merged.
- The checks are format, lint, types, unit, API and browser tests, and the build. Branch protection on `main`, which is not turned on yet, will require their combined result, `tests-passed`, on the latest commit, with the branch up to date with `main`, and nobody will be able to bypass it.
- An AI reviewer integrated with GitHub comments on the change. It advises and never approves.
- One developer, other than the author, approves.

### 2. Test on the QA tenant

- The approval starts an action that builds the pull request and deploys it to QA. The QA database is recreated from the seed, so a migration that is not merged yet leaves nothing behind.
- A stakeholder tests by hand, following the steps in the pull request, and records the result there. Success sets the `qa` check on that commit.
- QA holds one pull request at a time, and the next one waits. If that becomes a bottleneck, each pull request gets its own temporary tenant.

### 3. Review again and merge

- A developer reviews the final code, including anything that changed because of QA, and merges it to `main`.
- A new commit removes the approval and the `qa` check, so what is merged is what was tested. Branch protection on `main` requires the tests, the approval and the `qa` check.

### 4. Freeze the version

The **Freeze version** action runs at the end of the sprint or week, started by hand. It:

1. creates a release branch and a version tag, such as `v1.4.0`, from `main`, with the list of merged pull requests as release notes;
2. builds the API image and the web app files once, scans them, and stores both under that version;
3. runs the migrations and deploys to the stage tenant.

Everyone tests the whole release there. Work continues on `main` without changing it. A fix goes through the same pull request steps, is copied to the release branch, and becomes a new version (`v1.4.1`) that is tested on stage again.

### 5. Deploy to production

The **Deploy to production** action receives a version that was accepted on stage and waits for an approval in GitHub. It builds nothing: it deploys the same files that were tested.

1. Take a database snapshot and run the migrations as a Kubernetes Job.
2. Update the API containers gradually. The update stops if the new ones are not healthy.
3. Upload the web app to S3: first the files with a hash in their name, then `index.html`. Old files stay for open browser tabs.
4. Invalidate `index.html` in CloudFront. The other files never change under the same name, so they need no invalidation.
5. Run the smoke checks: health, the city list and the sign-in page.

**Rollback:** run the action again with the previous version. For this to work, each migration must stay compatible with the version before it; removing a column takes two releases.

## Production on AWS

```
                         ┌─ /*    → S3 (web app files)
Browser ──→ CloudFront ──┤
                         └─ /api  → WAF + load balancer ──→ EKS (API) ──→ RDS (PostgreSQL)
                                                             │
                                                             └──→ Anthropic, map search
```

| Part         | Service          | Notes                                                                                                                      |
| ------------ | ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Frontend** | CloudFront + S3  | Serves the static files near the visitor. The bucket is private.                                                           |
| **Backend**  | EKS + WAF        | At least two API containers in different zones, with automatic scaling. The load balancer accepts only CloudFront traffic. |
| **Database** | RDS (PostgreSQL) | Private network, a standby in a second zone, encryption, daily backups and point-in-time recovery.                         |

- **One address.** CloudFront serves the web app and passes `/api` to the backend, because the session cookie needs both on the same origin ([ADR 0003](adr/0003-session-in-an-http-only-cookie.md)).
- **CDN cache.** `/api` is not cached, except city maps, whose address changes with the image. The fallback of the web app to `index.html` must not apply to `/api`, or API errors would turn into pages.
- **WAF.** The AWS managed rules and a request limit by address, stricter on sign-in and import. The managed rules block bodies [over 8 KB](https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-baseline.html), so saving a city with its map (up to about 2.8 MB) and importing a long text need an exception to that rule.
- **Secrets and access.** AWS Secrets Manager holds the secrets. GitHub Actions and the containers use temporary IAM roles, with no stored AWS keys.
- **Separation.** Production has its own AWS account. QA and stage share a smaller cluster and database server in another one. Terraform describes all of them.

## Before the first production release

- Turn on branch protection for `main`. Until then the tests run, but nothing stops a merge.
- Write the Dockerfile of the API, the Kubernetes manifests, the Terraform code and the three actions (QA, freeze, production).
- Split `/api/health`. It checks the database, so it suits readiness. As a liveness check it would restart healthy containers during a database outage.
- Connect to PostgreSQL over TLS. The configuration has no option for it yet.
- Replace the seeded admin with real accounts or the organization's single sign-on.
- Generate `JWT_SECRET` for each tenant and set `NODE_ENV=production`, which makes the cookie `Secure`.
- Limit sign-in attempts and imports by account too. The WAF only sees addresses, and each import costs money.
- Choose a map provider with a service agreement. The public OpenStreetMap servers allow one search per second for the whole application, and each API container counts on its own, so two could exceed it.

## Operations

- **Monitoring:** logs, metrics and traces, with alerts on errors, response time, database connections, and the failures and cost of imports.
- **LLM:** a spending limit, a pinned model version, and a set of example passages that runs before the model or the prompt changes. If the provider is down, only the import stops.
- **Recovery:** practice a database restore every quarter.

## Growth

| When                         | Then                                                   |
| ---------------------------- | ------------------------------------------------------ |
| Cities manage their own data | Permissions for each city, and an audit log of changes |
| Whole documents are imported | Store files in S3 and extract in a queue with workers  |
| Many cities have maps        | Move the map images from PostgreSQL to S3              |
| Public traffic grows         | Cache the public reads in CloudFront                   |
| Inventories are needed       | The [GPC inventory plan](gpc-inventory-plan.md)        |
