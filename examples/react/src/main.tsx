import { StatusInk } from '@status-ink/react';
import '@status-ink/react/style.css';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

import './style.css';

const controlledStatuses = ['Queued', 'Tracing dependencies', 'Ready to ship'] as const;

function Example() {
  const [mounted, setMounted] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  return (
    <main>
      <p className="eyebrow">@status-ink/react</p>
      <h1>Animated status text for React.</h1>
      <label>
        <input
          checked={reducedMotion}
          onChange={(event) => setReducedMotion(event.currentTarget.checked)}
          type="checkbox"
        />{' '}
        Reduce motion
      </label>
      <button onClick={() => setMounted((value) => !value)} type="button">
        {mounted ? 'Unmount examples' : 'Mount examples'}
      </button>
      {mounted ? <StatusExamples reducedMotion={reducedMotion} /> : <p>Examples stopped.</p>}
    </main>
  );
}

function StatusExamples({ reducedMotion }: { reducedMotion: boolean }) {
  const [statusIndex, setStatusIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setStatusIndex((index) => (index + 1) % controlledStatuses.length);
    }, 2200);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <>
      <section>
        <h2>Controlled status</h2>
        <p className="status">
          <StatusInk
            ariaLive="polite"
            initial="enter"
            reducedMotion={reducedMotion}
            seed="react-controlled"
            status={controlledStatuses[statusIndex] ?? controlledStatuses[0]}
          />
        </p>
      </section>
      <section>
        <h2>Autonomous fallback</h2>
        <p className="status">
          <StatusInk
            effectSwitchEvery={1}
            holdMs={1400}
            order="provided"
            reducedMotion={reducedMotion}
            seed="react-autonomous"
            statuses={['Checking cache', 'Building example', 'Rendering preview']}
          />
        </p>
      </section>
    </>
  );
}

const root = document.querySelector('#root');

if (!root) {
  throw new Error('Missing #root element.');
}

createRoot(root).render(
  <StrictMode>
    <Example />
  </StrictMode>,
);
