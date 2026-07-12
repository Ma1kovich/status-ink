import { render } from 'svelte/server';

import { type ConformanceProps, runStatusInkConformance } from '../../../test/adapter-conformance';
import { StatusInk, type StatusInkProps } from '../src/index';

runStatusInkConformance({
  name: 'Svelte',
  render(props) {
    return render(StatusInk, { props: toSvelteProps(props) }).body;
  },
});

function toSvelteProps(props: ConformanceProps): StatusInkProps {
  const liveRegionProps: Pick<StatusInkProps, 'aria-live'> =
    props.ariaLive === undefined ? {} : { 'aria-live': props.ariaLive };

  if (props.status !== undefined) {
    const { ariaLive: _ariaLive, ...statusProps } = props;
    return { ...statusProps, ...liveRegionProps } satisfies StatusInkProps;
  }

  const { ariaLive: _ariaLive, ...statusProps } = props;
  return { ...statusProps, ...liveRegionProps } satisfies StatusInkProps;
}
