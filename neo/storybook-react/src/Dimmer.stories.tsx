import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoDimmer } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoDimmer>;

const meta: Meta<Args> = {
  title: 'Smart home/Dimmer',
  ...describeReact('neo-dimmer'),
  args: { label: 'Lamp', icon: 'lamp', value: 45, name: 'lamp', disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 90 }}><NeoDimmer {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Off: StoryObj<Args> = { args: { value: 0 } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
