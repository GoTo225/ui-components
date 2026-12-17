import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCover } from 'neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoCover>;

const meta: Meta<Args> = {
  title: 'Smart home/Cover',
  ...describeReact('neo-cover'),
  args: { label: 'Living room blind', kind: 'blind', closed: 55, tilt: 30, disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoCover {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Curtain: StoryObj<Args> = { args: { label: 'Bedroom curtain', kind: 'curtain', closed: 40 } };

export const GarageDoor: StoryObj<Args> = { args: { label: 'Garage door', kind: 'door', closed: 70 } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
