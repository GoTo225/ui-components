import { describe } from '../../storybook-shared/describe';

/** React names: neo-select becomes onSelect. */
export const describeReact = (tag: string) =>
  describe(tag, (name) => 'on' + name.replace(/^neo-/, '').replace(/^./, (letter) => letter.toUpperCase()));
