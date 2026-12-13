# Write-up

## 1. AI tools and workflow

- Claude Code (Opus 5.5) for design, code, tests and docs.
- Design before code: it interviewed me in rounds of numbered questions, each with a recommendation that I accepted, changed or redirected.
- I approved each stage before the next one. Each ended with every check green and a commit.

## 2. A moment where AI saved time

- **Prompt:** the exercise, my stack, a folder-structure guide and the instruction to question me before building.
- **Result:** it found gaps in the exercise before any code. "On track" is undefined, and the sample data has planned actions whose start year has passed.
- **Why it was good:** we settled the rule on paper with Greenville's expected numbers, which became the first test.

## 3. A moment where I corrected the AI

- **What it got wrong:** it proposed its own `ActionExtractor` interface, with a fake implementation, around the LLM.
- **How I caught it:** I knew that NestJS had published an official AI module, and I sent it the documentation.
- **What we did instead:** used `@nestjs/ai`, which already has structured output, retries and a fake model for tests.

## 4. Session structure

- **Context up front:** the exercise, the stack, the structure I wanted and CityCatalyst as a reference.
- **Instruction files:** [AGENTS.md](AGENTS.md) holds the rules, [CONTEXT.md](CONTEXT.md) the vocabulary and [docs/adr](docs/adr) the decisions.
- **Stages:** skeleton, API, web app, closing; then a second round after my review (oxlint, Swagger, city maps).
- **Verification:** the AI checked its work with tests, a real database, a real browser and the real model.

## 5. Dependencies and stack

- **NestJS, TypeORM, PostgreSQL:** feature modules match the domain, and the data is relational.
- **React and Vite, not Next.js:** an admin tool and a small dashboard do not need server rendering.
- **TanStack Query and React Hook Form:** they cover server and form state, with no global store.
- **Claude Haiku:** the extraction is short and well defined, and took under 2 seconds.
- **OpenStreetMap:** no key, and a saved image keeps public pages off the map servers.
- **Versions:** the AI added ranges (`^`, `~`). I had every version pinned, and none changes without my approval.

## 6. With more time

- **First:** rate limits, accounts with permissions for each city, and an audit log.
- **Import:** several actions from one document, the source sentence beside each field, and an evaluation set for the prompt.
- **Projection:** emissions growth, gradual ramp-up and the uncertainty of planned actions.
- **Full product:** yearly inventories based on the GPC, the standard that CityCatalyst uses ([plan](docs/gpc-inventory-plan.md)).

## 7. Deployment

AWS: CloudFront and S3 for the web app, EKS behind a load balancer for the API, RDS for PostgreSQL. GitHub Actions takes each change through QA and stage to production. See the [deployment plan](docs/deployment-plan.md).
