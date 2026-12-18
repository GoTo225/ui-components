import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSparkline } from '@stuff-by-toby/neo-react';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoSparkline>;

const meta: Meta<Args> = {
  title: 'Dashboard/Sparkline',
  ...describeReact('neo-sparkline'),
  args: { values: [6.2, 5.5, 7.2, 6.9, 5.9, 7.6, 5.5], type: 'line', label: 'Energy for each day' },
  render: (args) => <div style={{ maxWidth: 220 }}><NeoSparkline {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Bars: StoryObj<Args> = { args: { type: 'bar' } };

export const Goal: StoryObj<Args> = { args: { type: 'goal', values: [1, 1, 1, 0, 1, 1, 1, 1, 0, 1], label: '8 of 10 days' } };
