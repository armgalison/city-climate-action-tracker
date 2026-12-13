# TypeScript 7 and oxlint, without the Nest CLI

TypeScript 7 is the native rewrite of the compiler in Go. It no longer exposes the JavaScript compiler API, which `typescript-eslint` and the Nest CLI 12 depend on. To move to it we replaced ESLint with oxlint, whose typed rules run on the same native compiler, and we build the backend with `tsc` instead of `nest build`.

Measured on the development machine, median of three runs without a build cache:

| Check                                                | Before | After  |
| ---------------------------------------------------- | ------ | ------ |
| Lint (ESLint 10, then oxlint)                        | 5.2 s  | 0.57 s |
| Type check of every workspace (TypeScript 6, then 7) | 3.6 s  | 0.65 s |
| Backend build (`nest build`, then `tsc`)             | 1.7 s  | 0.32 s |

The lint comparison is not rule for rule: both run the typed safety rules and the React hooks rules, but their recommended sets differ.

## Consequences

- `@nestjs/swagger` names TypeScript 5 or 6 as an optional peer, and only its CLI plugin imports it. An entry in `overrides` lets npm install it next to TypeScript 7. `npm ls` still reports the peer as invalid. Remove the entry when the package accepts 7.
- There is no `nest generate`, and no Nest CLI plugin. The OpenAPI decorators are therefore written by hand.
- `npm run dev` in the backend is `tsc --watch` next to `node --watch`.
- The Nest CLI can come back when it supports TypeScript 7.
