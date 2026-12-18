import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoFan } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoFan>;

const meta: Meta<Args> = {
  title: 'Smart home/Fan',
  ...describeReact('neo-fan'),
  args: { label: 'Bedroom fan', speed: '2', levels: 3, automatic: true, swing: true, note: 'Bedroom, 23.4°', disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoFan {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Off: StoryObj<Args> = { args: { speed: 'off' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
