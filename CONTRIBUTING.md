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

By contributing, you agree that your contribution is licensed under the repository's MIT license.
