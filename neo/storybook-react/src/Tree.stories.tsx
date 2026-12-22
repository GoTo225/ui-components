import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoTree } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { houseDevices } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoTree>;

const meta: Meta<Args> = {
  title: 'Data display/Tree',
  ...describeReact('neo-tree'),
  args: { label: 'House', items: houseDevices, value: 'kitchen-sensor', expanded: [], onChange: fn(), onExpand: fn() },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoTree {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Everything folded up but the first floor. */
export const Folded: StoryObj<Args> = { args: { value: '', expanded: ['first'] } };
