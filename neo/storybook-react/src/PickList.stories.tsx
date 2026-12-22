import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoPickList } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { homeScreen } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoPickList>;

const meta: Meta<Args> = {
  title: 'Data display/PickList',
  ...describeReact('neo-pick-list'),
  args: { label: 'Home screen', options: homeScreen, value: ['lights', 'heating'], sourceLabel: 'Available', targetLabel: 'Home screen', onChange: fn() },
  render: (args) => <div style={{ maxWidth: 760 }}><NeoPickList {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Too narrow for two columns: the lists stand one above the other. */
export const Phone: StoryObj<Args> = { render: (args) => <div style={{ maxWidth: 360 }}><NeoPickList {...args} /></div> };
