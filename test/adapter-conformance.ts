import type { TextEffect } from '@status-ink/core';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';

interface SharedConformanceProps {
  ariaLive?: 'off' | 'polite' | 'assertive';
  effects?: readonly TextEffect[];
  reducedMotion?: boolean | 'auto';
  shimmer?: boolean;
  speed?: number;
}

export type ConformanceProps = SharedConformanceProps &
  (
    | {
        initial?: 'static' | 'enter';
        status: string;
        statuses?: never;
      }
    | {
        initial?: never;
        status?: never;
        statuses: readonly string[];
      }
  );

export interface StatusInkTestAdapter {
  name: string;
  render(props: ConformanceProps): Promise<string> | string;
}

const throwingEffect: TextEffect = {
  enter() {
    throw new Error('enter should not run during server-side rendering');
  },
  transition() {
    throw new Error('transition should not run during server-side rendering');
  },
};

export function runStatusInkConformance(adapter: StatusInkTestAdapter): void {
  describe(`${adapter.name} StatusInk SSR conformance`, () => {
    it('renders controlled initial text without starting effects', async () => {
      const fragment = await renderFragment(adapter, {
        effects: [throwingEffect],
        shimmer: false,
        status: 'Loading',
      });

      expectPlainDisplay(fragment, 'Loading');
    });

    it('renders autonomous initial text without starting effects', async () => {
      const fragment = await renderFragment(adapter, {
        effects: [throwingEffect],
        shimmer: false,
        statuses: ['Loading'],
      });

      expectPlainDisplay(fragment, 'Loading');
    });

    it('renders the default shimmer structure', async () => {
      const fragment = await renderFragment(adapter, { statuses: ['Loading'] });
      const root = expectSingleDisplayRoot(fragment);

      expectClasses(root, ['status-ink', 'status-ink--shimmer']);
      expect(root.children).toHaveLength(2);

      const visibleText = expectElement(root.children[0]);
      const shimmer = expectElement(root.children[1]);
      expect(visibleText.textContent).toBe('Loading');
      expect(visibleText.hasAttribute('aria-hidden')).toBe(false);
      expectClasses(shimmer, ['status-ink__shimmer']);
      expect(shimmer.getAttribute('aria-hidden')).toBe('true');
      expect(shimmer.children).toHaveLength(1);

      const highlight = expectElement(shimmer.children[0]);
      expectClasses(highlight, ['status-ink__highlight']);
      expect(highlight.textContent).toBe('Loading');
    });

    it('renders plain text when shimmer is disabled', async () => {
      const fragment = await renderFragment(adapter, {
        shimmer: false,
        statuses: ['Loading'],
      });

      expectPlainDisplay(fragment, 'Loading');
    });

    it('suppresses shimmer for reduced motion', async () => {
      const fragment = await renderFragment(adapter, {
        reducedMotion: true,
        statuses: ['Loading'],
      });

      expectPlainDisplay(fragment, 'Loading');
    });

    it('does not render a live region by default', async () => {
      const fragment = await renderFragment(adapter, { statuses: ['Loading'] });

      expect(fragment.querySelectorAll('[aria-live]')).toHaveLength(0);
      expect(fragment.querySelectorAll('[role="status"]')).toHaveLength(0);
    });

    it('renders an opt-in live region without announcing the display markup', async () => {
      const fragment = await renderFragment(adapter, {
        ariaLive: 'polite',
        statuses: ['Loading'],
      });
      const liveRegion = expectSingleElement(fragment, '.status-ink__sr');
      const root = expectSingleDisplayRoot(fragment);
      const liveRegions = fragment.querySelectorAll('[aria-live]');
      const statusRoles = fragment.querySelectorAll('[role="status"]');

      expect(liveRegions).toHaveLength(1);
      expect(liveRegions[0]).toBe(liveRegion);
      expect(statusRoles).toHaveLength(1);
      expect(statusRoles[0]).toBe(liveRegion);
      expect(liveRegion.getAttribute('aria-live')).toBe('polite');
      expect(liveRegion.getAttribute('role')).toBe('status');
      expect(liveRegion.textContent).toBe('Loading');
      expect(root.children).toHaveLength(2);
      expect(root.children[0]?.getAttribute('aria-hidden')).toBe('true');
      expect(root.children[1]?.getAttribute('aria-hidden')).toBe('true');
    });

    it('does not announce a controlled enter before it completes', async () => {
      const fragment = await renderFragment(adapter, {
        ariaLive: 'polite',
        initial: 'enter',
        status: 'Loading',
      });
      const liveRegion = expectSingleElement(fragment, '.status-ink__sr');

      expect(liveRegion.getAttribute('aria-live')).toBe('polite');
      expect(liveRegion.getAttribute('role')).toBe('status');
      expect(liveRegion.textContent).toBe('');
    });

    it('scales the shimmer duration custom property with speed', async () => {
      const fragment = await renderFragment(adapter, {
        speed: 2,
        statuses: ['Loading'],
      });
      const root = expectSingleDisplayRoot(fragment);

      expect(root.style.getPropertyValue('--status-ink-shimmer-duration')).toBe('1500ms');
    });
  });
}

async function renderFragment(
  adapter: StatusInkTestAdapter,
  props: ConformanceProps,
): Promise<DocumentFragment> {
  return JSDOM.fragment(await adapter.render(props));
}

function expectPlainDisplay(fragment: DocumentFragment, text: string): void {
  const root = expectSingleDisplayRoot(fragment);

  expectClasses(root, ['status-ink']);
  expect(root.textContent).toBe(text);
  expect(root.children).toHaveLength(0);
}

function expectSingleDisplayRoot(fragment: DocumentFragment): HTMLElement {
  return expectSingleElement(fragment, '.status-ink');
}

function expectSingleElement<T extends Element = HTMLElement>(
  fragment: DocumentFragment,
  selector: string,
): T {
  const elements = fragment.querySelectorAll<T>(selector);
  expect(elements).toHaveLength(1);
  return expectElement(elements[0]);
}

function expectElement<T extends Element>(element: T | undefined): T {
  expect(element).toBeDefined();
  if (element === undefined) {
    throw new Error('Expected an element');
  }

  return element;
}

function expectClasses(element: Element, classes: readonly string[]): void {
  expect(new Set(element.classList)).toEqual(new Set(classes));
}
