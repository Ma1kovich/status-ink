import {
  createDecodeEffect,
  createSeededRandom,
  startStatusAnimator,
  startStatusTransition,
} from '@status-ink/core';

import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Missing #app element.');
}

app.innerHTML = `
  <main>
    <p class="eyebrow">@status-ink/core</p>
    <h1>Animated status text without a framework</h1>
    <label><input id="reduced-motion" type="checkbox" /> Reduce motion</label>
    <section>
      <h2>Controlled status</h2>
      <p id="controlled" class="status" aria-live="polite"></p>
      <button id="advance" type="button">Next status</button>
    </section>
    <section>
      <h2>Autonomous rotation</h2>
      <p id="autonomous" class="status"></p>
    </section>
  </main>
`;

const statuses = ['Queued', 'Tracing dependencies', 'Ready to ship'] as const;
const reducedMotionInput = requiredElement<HTMLInputElement>('#reduced-motion');
const controlledOutput = requiredElement<HTMLParagraphElement>('#controlled');
const autonomousOutput = requiredElement<HTMLParagraphElement>('#autonomous');
const advanceButton = requiredElement<HTMLButtonElement>('#advance');
let statusIndex = 0;
let cleanup = startExamples();

advanceButton.addEventListener('click', () => {
  statusIndex = (statusIndex + 1) % statuses.length;
  cleanup.update(statuses[statusIndex] ?? statuses[0]);
});

reducedMotionInput.addEventListener('change', () => {
  cleanup.stop();
  cleanup = startExamples();
});

window.addEventListener('pagehide', () => cleanup.stop(), { once: true });

function startExamples() {
  const reducedMotion = reducedMotionInput.checked;
  const digitalDecode = createDecodeEffect({
    glyphs: '01',
    random: createSeededRandom('core-custom-glyphs'),
  });
  const transition = startStatusTransition({
    effects: [digitalDecode],
    initial: 'enter',
    reducedMotion,
    seed: 'core-controlled',
    status: statuses[statusIndex] ?? statuses[0],
  });
  const unsubscribe = transition.subscribe((text) => {
    controlledOutput.textContent = text;
  });
  const animator = startStatusAnimator({
    effectSwitchEvery: 1,
    holdMs: 1400,
    order: 'provided',
    reducedMotion,
    seed: 'core-autonomous',
    statuses: ['Checking cache', 'Building example', 'Rendering preview'],
  });
  const unsubscribeAnimator = animator.subscribe((text) => {
    autonomousOutput.textContent = text;
  });

  return {
    stop() {
      unsubscribe();
      unsubscribeAnimator();
      transition.stop();
      animator.stop();
    },
    update(status: string) {
      transition.update(status);
    },
  };
}

function requiredElement<Element extends HTMLElement>(selector: string): Element {
  const element = document.querySelector<Element>(selector);

  if (!element) {
    throw new Error(`Missing ${selector} element.`);
  }

  return element;
}
