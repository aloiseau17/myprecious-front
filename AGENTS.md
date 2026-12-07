# Project instructions

## Project and stack

- This repository is the Nuxt 4/Vue frontend for My Precious. The backend is a separate API.
- The app uses JavaScript, Element Plus, Axios, Pinia, and Sass. Follow the patterns already used in the relevant files.
- Application source lives in `src/`; Nuxt is configured with `src/` as its source directory.

## Conventions

- Prefer straightforward, readable changes over clever or unnecessary abstractions.
- Keep templates declarative; move logic beyond simple property access into computed properties or functions.
- Name composable options object types with the `Options` suffix (for example, `MovieFormFieldsOptions`).
- Put reusable domain entity types in `src/types/`, organized by domain (for example `src/types/movie.ts` and `src/types/user.ts`). Import shared types explicitly rather than declaring them as ambient globals.
- Put API calls in a dedicated file per domain under `src/api/` (for example `src/api/movies.ts`), exposing one function per endpoint that returns data. Stores, composables, and components call these functions instead of axios directly; the api files reuse the Axios plugin for transport.
- Keep consumer-specific component props, form state, and API-specific shapes local until they are genuinely reused.
- Keep frontend work in this repository; do not assume backend API behavior or make backend changes here.
- Reuse the existing Axios and authentication plugins for API calls and token handling.
- Keep credentials and environment-specific values out of source control. Use the existing `.env.dev` configuration.
- Do not edit generated output or installed dependencies such as `.nuxt/`, `.output/`, or `node_modules/`.

## Validation

- Run `npm run lint` and `npm run format` after code changes. Run `npm run typecheck` to validate TypeScript. Run `npm test` for Vitest tests.
- Write focused component tests as `*.test.ts` files under `src/`, using Vitest, Vue Test Utils, and jsdom. Run `npm run build` when changes affect Nuxt configuration, dependencies, or application build behavior.
- Use `Promise.withResolvers()` in tests that need to control when a promise settles.
- Keep mutable test state local to each test. Prefer a setup function that accepts scenario inputs and returns test dependencies over suite-scoped mutable variables; reserve shared variables for setup that is genuinely common.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default five-label triage vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

Use the single-context layout: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
