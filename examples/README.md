# Examples

Each directory is a standalone Vite project that uses the public `0.1.0` package interface and is
the source for its linked StackBlitz project.

- [TypeScript](https://stackblitz.com/fork/github/Ma1kovich/status-ink/tree/main/examples/core?startScript=dev)
- [React](https://stackblitz.com/fork/github/Ma1kovich/status-ink/tree/main/examples/react?startScript=dev)
- [Vue](https://stackblitz.com/fork/github/Ma1kovich/status-ink/tree/main/examples/vue?startScript=dev)
- [Svelte](https://stackblitz.com/fork/github/Ma1kovich/status-ink/tree/main/examples/svelte?startScript=dev)

`npm run test:examples` verifies these projects by replacing the Status Ink registry dependencies
with locally packed tarballs in temporary copies.
