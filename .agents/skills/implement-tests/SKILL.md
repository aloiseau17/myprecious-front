---
name: implement-tests
description: Use when adding tests for new behavior, bug fixes, or existing features in this Nuxt/Vue frontend. Select between unit and integration tests, implement focused Vitest coverage, and verify it.
---

# Implement tests

Plan and implement focused tests for this Nuxt/Vue frontend.

## Workflow

1. Read the relevant implementation, `AGENTS.md`, and nearby tests. Confirm the observable behavior to protect and inspect existing test helpers before adding new ones. When the same domain fixture factory is needed across test files or is intended for broad reuse, ask the user whether to add or extract a shared helper under `src/test-utils/`; keep one-off factories local.
2. Choose the test level:
   - Use a **unit test** when the behavior belongs to one component, composable, or function and can be verified without exercising collaboration between real frontend units. Isolate collaborators that are outside the behavior under test.
   - Use an **integration test** when confidence depends on multiple real frontend pieces working together, such as a component with its store or composable. Keep internal collaborators real; mock external boundaries such as API or network calls.
   - Add both levels only when each verifies distinct behavior. Avoid repeating the same assertion at multiple levels.
   - Browser-driven end-to-end tests are outside the current setup; ask before introducing that tooling.
3. Use test-first when the request changes or fixes behavior: write a failing test that captures the expected behavior before changing implementation. For coverage of behavior that already exists, write the test against its observable contract and verify it.
4. Add or update a focused `*.test.ts` under `src/`, following the nearby Vitest and Vue Test Utils patterns. Assert user-visible output or public behavior rather than private implementation details. Mock API calls through their domain module in `src/api/` (for example `vi.mock('~/api/movies')` over `searchMovies`) rather than stubbing axios, so the test names the API being faked; fall back to stubbing the axios instance only when the code under test calls axios directly because no api module covers it yet, and say so in the report.
5. Run the focused test with `npm test -- <path-to-test-file>`. Fix test setup or assertions when they are the cause, then rerun the test.
6. If a failure indicates a production-code defect, pause and ask the user before changing application code. Report unrelated existing failures explicitly.
7. Report the behavior covered, the test level chosen and why, the command run, and its result.

## Coverage

Treat coverage as a diagnostic signal, not a target. Do not chase 100% or add tests for trivial lines just to raise the percentage; prioritize meaningful behavior, important branches, and risk.

## Project test conventions

- Tests use Vitest, Vue Test Utils, and jsdom.
- Place test files under `src/` with the `*.test.ts` suffix.
- Use the `@` alias for imports from `src/`.
- Run all tests with `npm test`; use `npm run test:coverage` to inspect coverage, including untested source files.
- `vitest.config.ts` is the source of truth for test configuration.
