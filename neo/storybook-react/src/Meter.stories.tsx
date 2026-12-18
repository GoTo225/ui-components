import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoMeter } from '@stuff-by-toby/neo-react';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoMeter>;

const meta: Meta<Args> = {
  title: 'Dashboard/Meter',
  ...describeReact('neo-meter'),
  args: { label: 'Kitchen', value: 12.5, min: 0, max: 15.2, unit: 'kWh', big: false },
  render: (args) => <div style={{ maxWidth: 360 }}><NeoMeter {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const WithAMark: StoryObj<Args> = { args: { label: 'December budget', value: 30.8, max: 65, unit: '€', digits: 2, big: true, mark: 31.45, markLabel: 'plan for today' } };

export const OverTheLimit: StoryObj<Args> = { args: { label: 'Data', value: 58, max: 50, unit: 'GB' } };
