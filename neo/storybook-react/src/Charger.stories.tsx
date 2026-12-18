import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCharger } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoCharger>;

const meta: Meta<Args> = {
  title: 'Smart home/Charger',
  ...describeReact('neo-charger'),
  args: { label: 'Car', level: 64, limit: 80, minLimit: 50, charging: true, night: true, note: 'Ready at 01:16', disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoCharger {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Waiting: StoryObj<Args> = { args: { charging: false, note: 'Starts at 23:00, ready at 01:16' } };

export const NearlyEmpty: StoryObj<Args> = { args: { level: 4 } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
