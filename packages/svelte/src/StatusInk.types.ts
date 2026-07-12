import type {
  UseAutonomousStatusInkOptions,
  UseControlledStatusInkOptions,
} from './useStatusInk.svelte.js';

interface StatusInkRenderProps {
  shimmer?: boolean;
  'aria-live'?: 'off' | 'polite' | 'assertive';
}

export type ControlledStatusInkProps = UseControlledStatusInkOptions & StatusInkRenderProps;
export type AutonomousStatusInkProps = UseAutonomousStatusInkOptions & StatusInkRenderProps;
export type StatusInkProps = ControlledStatusInkProps | AutonomousStatusInkProps;
