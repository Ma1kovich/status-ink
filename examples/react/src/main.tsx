import { StatusInk } from '@status-ink/react';
import '@status-ink/react/style.css';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';

import './style.css';

const controlledStatuses = ['Queued', 'Tracing dependencies', 'Ready to ship'] as const;

function Example() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);

  return (
    <main>
      <p className="eyebrow">@status-ink/react</p>
      <h1>Animated status text for React</h1>
      <label>
        <input
          checked={reducedMotion}
          onChange={(event) => setReducedMotion(event.currentTarget.checked)}
          type="checkbox"
        />{' '}
        Reduce motion
      </label>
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
        <button
          onClick={() => setStatusIndex((index) => (index + 1) % controlledStatuses.length)}
          type="button"
        >
          Next status
        </button>
      </section>
      <section>
        <h2>Autonomous rotation</h2>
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
    </main>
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
