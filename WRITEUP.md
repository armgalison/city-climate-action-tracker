# Write-up

## 1. AI tools and workflow

- Claude Code (Opus 5.5) for design, code, tests and docs.
- Design before code: I had it interview me in rounds. It asked numbered questions with a recommendation for each, and I accepted, changed or redirected them.
- Four stages (skeleton, API, web app, closing), each ending with every check green, a summary and a commit. I approved each stage before the next one.
- A second round after my review: oxlint, Swagger, and a map for each city.

## 2. A moment where AI saved time

> DRAFT, rewrite in your own words.

- **Prompt:** the exercise, my stack, the folder-structure guide and the instruction to question me before building.
- **Result:** two rounds of questions that found gaps in the exercise before any code. "On track" is undefined, and the sample data has planned actions whose start year has passed.
- **Why it was good:** the rule was settled on paper, with Greenville's expected numbers, and those numbers became the first test.

## 3. A moment where I corrected the AI

> DRAFT, rewrite in your own words.

**The LLM layer**

- **What it proposed:** its own `ActionExtractor` interface with a fake implementation around the LLM.
- **How I caught it:** I knew that NestJS had published an official AI module, and I sent it the documentation.
- **What we did instead:** used `@nestjs/ai`, which already has structured output, retries and a fake model for tests. The custom layer was never written.

**Dependency versions**

- **What it did:** added dependencies with version ranges (`^`, `~`), the npm default, so an update could arrive without review.
- **How I caught it:** I reviewed the `package.json` files.
- **What we did instead:** pinned every version, and added a rule to [AGENTS.md](AGENTS.md): new dependencies are pinned, and no version changes without my approval.

## 4. Session structure

- Context up front: the exercise, the stack, the structure I wanted and CityCatalyst as a reference.
- [AGENTS.md](AGENTS.md) holds the product rules and conventions, [CONTEXT.md](CONTEXT.md) the vocabulary and [docs/adr](docs/adr) the decisions that a reader would question.
- The AI verified its own work with tests, a real database, a real browser and three calls to the real model.

## 5. Dependencies and stack

- **NestJS, TypeORM, PostgreSQL:** the feature modules match the domain, and the data is relational. Fastify replaces Express at no cost.
- **React and Vite instead of Next.js:** an admin tool and a small dashboard do not need server rendering.
- **TanStack Query and React Hook Form:** they cover server and form state, so there is no global store.
- **Claude Haiku:** the extraction is short and well defined. It answered in under 2 seconds.
- **oxlint instead of ESLint:** lint went from 5.2 s to 0.6 s. I also tried TypeScript 7 and went back to 6, because the Nest CLI does not support 7 yet.
- **Swagger:** docs at `/api/docs`, with tests that keep them true to the API.
- **OpenStreetMap with pigeon-maps, as in CityCatalyst:** no key, and a saved image so that public pages never call the map servers ([ADR 0004](docs/adr/0004-the-city-map-is-an-image-drawn-in-the-browser.md)).

## 6. With more time

- **First:** rate limits, accounts with permissions for each city, and an audit log.
- **Import:** several actions from one document, with the source sentence shown beside each field, and an evaluation set for the prompt.
- **Projection:** emissions growth, actions that ramp up over time, and the uncertainty of planned actions.
- **Maps:** a provider with a service agreement.
- **Next phase:** yearly inventories based on the GPC, the standard that CityCatalyst uses, instead of one typed baseline ([plan](docs/gpc-inventory-plan.md)).

## 7. Deployment

See the [deployment plan](docs/deployment-plan.md).
