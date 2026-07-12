# @status-ink/react

React component and hook for animated status and progress text.

```sh
npm install @status-ink/react
```

```tsx
import { StatusInk } from '@status-ink/react';
import '@status-ink/react/style.css';

export function LoadingStatus({ status }: { status: string }) {
  return <StatusInk ariaLive="polite" status={status} />;
}
```

Use autonomous fallback statuses when your application has no real progress updates yet:

```tsx
import { StatusInk } from '@status-ink/react';

export function FallbackStatus() {
  return <StatusInk holdMs={2000} statuses={['Loading', 'Indexing', 'Ready']} />;
}
```

Use `useStatusInk(...)` when you want to own the markup. The hook and component stop their active
runner when the owning React tree unmounts.

Reduced motion defaults to `auto` and follows `prefers-reduced-motion`. It preserves status changes
while disabling effects and shimmer. Pass `reducedMotion={true}` or `false` to override it, and
`shimmer={false}` to disable shimmer independently. Status text is quiet to assistive technology by
default; opt into `ariaLive="polite"` or `"assertive"` only for meaningful announcements.

[Open the React example in StackBlitz](https://stackblitz.com/fork/github/Ma1kovich/status-ink/tree/main/examples/react?startScript=dev)

[Documentation](https://github.com/Ma1kovich/status-ink#readme) ·
[Live demo](https://ma1kovich.github.io/status-ink/) ·
[Issues](https://github.com/Ma1kovich/status-ink/issues) ·
[npm](https://www.npmjs.com/package/@status-ink/react)
