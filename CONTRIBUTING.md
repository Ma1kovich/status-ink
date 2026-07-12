# Contributing

Keep changes focused, preserve the small public interfaces, and avoid adding product features
without an agreed issue.

## Local workflow

Use a supported Node version and install the exact locked dependencies:

```sh
npm install
```

Before opening a pull request, run:

```sh
npm run check
npm test
npm run build
```

Run `npm run release:check` for changes to packages, examples, public documentation, or release
configuration. Tests live beside their package boundary. Public behavior changes should include a
rendering or behavior test rather than only checking prop or type metadata.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/) so release notes can be generated
from the commit history. Prefer an imperative summary such as `fix: keep the effect preview visible`
or `feat(react): add a rendering option`. Add `!` and a `BREAKING CHANGE:` footer for breaking
changes.

By contributing, you agree that your contribution is licensed under the repository's MIT license.
