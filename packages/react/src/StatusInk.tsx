import { resolveVisualTreatment } from '@status-ink/shared';
import { Fragment, type CSSProperties, type FC, type ReactElement } from 'react';

import {
  useStatusInkRendering,
  type UseAutonomousStatusInkOptions,
  type UseControlledStatusInkOptions,
} from './useStatusInk';

interface StatusInkRenderProps {
  shimmer?: boolean;
  ariaLive?: 'off' | 'polite' | 'assertive';
}

type ControlledStatusInkProps = UseControlledStatusInkOptions & StatusInkRenderProps;
type AutonomousStatusInkProps = UseAutonomousStatusInkOptions & StatusInkRenderProps;
export type StatusInkProps = ControlledStatusInkProps | AutonomousStatusInkProps;

type ShimmerStyle = CSSProperties & {
  '--status-ink-shimmer-duration': string;
};

export const StatusInk: FC<StatusInkProps> = (props) => {
  const { announcementText, reducedMotion, text } = useStatusInkRendering(props);
  const treatment = resolveVisualTreatment({
    ariaLive: props.ariaLive,
    reducedMotion,
    shimmer: props.shimmer,
    speed: props.speed,
  });
  const shimmerStyle: ShimmerStyle = {
    '--status-ink-shimmer-duration': `${treatment.shimmerDurationMs}ms`,
  };

  if (treatment.ariaLive) {
    return (
      <Fragment>
        <span aria-live={treatment.ariaLive} className="status-ink__sr" role="status">
          {announcementText}
        </span>
        {renderDisplayText({
          ariaHidden: treatment.hideDisplayFromAssistiveTechnology,
          shouldShimmer: treatment.shimmer,
          shimmerStyle,
          text,
        })}
      </Fragment>
    );
  }

  return renderDisplayText({ shouldShimmer: treatment.shimmer, shimmerStyle, text });
};

function renderDisplayText(options: {
  ariaHidden?: boolean;
  shouldShimmer: boolean;
  shimmerStyle: ShimmerStyle;
  text: string;
}): ReactElement {
  if (!options.shouldShimmer) {
    return (
      <span aria-hidden={options.ariaHidden} className="status-ink">
        {options.text}
      </span>
    );
  }

  return (
    <span className="status-ink status-ink--shimmer" style={options.shimmerStyle}>
      <span aria-hidden={options.ariaHidden}>{options.text}</span>
      <span aria-hidden="true" className="status-ink__shimmer">
        <span className="status-ink__highlight">{options.text}</span>
      </span>
    </span>
  );
}
