# AGENTS.md

Repository guidance for coding agents and contributors.

## Commands

- Use Conventional Commits for every commit; generated changelogs depend on the commit history.
- Format with `npm run format`.
- Check formatting, lint, and types with `npm run check`.
- Run tests with `npm test`.
- Run coverage with `npm run coverage`.
- Build all packages and apps with `npm run build`.

Use the repo commands rather than editor defaults. If VS Code formatting differs, disable editor formatting for this workspace or configure it to call `npm run format` before committing.

## Architecture

- Keep domain terms aligned with `CONTEXT.md`.
- `@status-ink/core` is framework-free. Do not add Vue, React, DOM, CSS, or browser-global behavior to core.
- Status labels are caller-owned. Do not add a built-in label catalog to core.
- Adapter packages own rendering details such as shimmer markup, CSS, framework lifecycle, and component props.
- Built-in and custom effects share the same `TextEffect` interface: `enter(...)` and `transition(...)`.
- Keep one effect implementation per file under `packages/core/src/effects/`.
- Keep tests close to the module shape: animator tests in `packages/core/test/animator.test.ts`, effect tests under `packages/core/test/effects/`, adapter tests under each adapter package.

## Review Bar

- Prefer small public interfaces with deep implementations behind them.
- Avoid broad lockfile or formatting churn unrelated to the task.
- Do not treat prop metadata tests as enough for adapters; assert rendered output for rendering behavior.
