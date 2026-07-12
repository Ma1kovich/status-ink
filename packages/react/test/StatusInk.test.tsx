import { renderToString } from 'react-dom/server';

import { runStatusInkConformance } from '../../../test/adapter-conformance';
import { StatusInk } from '../src/index';

runStatusInkConformance({
  name: 'React',
  render(props) {
    return renderToString(<StatusInk {...props} />);
  },
});
