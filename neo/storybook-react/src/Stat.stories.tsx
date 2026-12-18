import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoStat } from '@stuff-by-toby/neo-react';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoStat>;

const meta: Meta<Args> = {
  title: 'Dashboard/Stat',
  ...describeReact('neo-stat'),
  args: { value: 44.8, digits: 1, unit: 'kWh', change: '3.1 kWh less than last week', trend: 'down', bad: false },
  render: (args) => <div style={{ maxWidth: 280 }}><NeoStat {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const BadNews: StoryObj<Args> = { args: { value: 13.89, digits: 2, unit: '€', change: '0.97 € more than last week', trend: 'up', bad: true } };
