# TypeScript 6 for the Nest CLI, with oxlint

TypeScript 7 is the native rewrite of the compiler in Go. We moved to it, measured it and went back to 6.0. Version 7 no longer exposes the JavaScript compiler API, so the Nest CLI 12 does not run on it, and `@nestjs/swagger` does not accept it as a peer. The project is small, and the standard `nest build` and `nest start --watch` are worth more to it than a few seconds.

We kept oxlint, which replaced ESLint in the same change. Its typed rules run on a native compiler of their own, so it does not depend on the installed TypeScript.

Measured on the development machine, median of three runs without a build cache:

| Check                         | TypeScript 6 | TypeScript 7   |
| ----------------------------- | ------------ | -------------- |
| Lint with oxlint              | 0.58 s       | 0.57 s         |
| Type check of every workspace | 3.9 s        | 0.65 s         |
| Backend build                 | 1.9 s        | 0.32 s (`tsc`) |

ESLint took 5.2 s. Its rules and those of oxlint are not the same set, so that comparison is approximate.

## Consequences

- Move to TypeScript 7 when the Nest CLI and `@nestjs/swagger` support it. The code already compiled on it without changes.
- The typed lint rules follow the semantics of TypeScript 7, while the build uses 6. If they disagree, the type check decides.
