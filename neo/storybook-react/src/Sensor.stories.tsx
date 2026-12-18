import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSensor } from '@stuff-by-toby/neo-react';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoSensor>;

const meta: Meta<Args> = {
  title: 'Smart home/Sensor',
  ...describeReact('neo-sensor'),
  args: { label: 'Motion, hall', value: 'Quiet', icon: 'motion', alert: false },
  render: (args) => <div style={{ maxWidth: 200 }}><NeoSensor {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Alert: StoryObj<Args> = { args: { label: 'Bathroom window', value: 'Open', icon: 'window', alert: true } };
