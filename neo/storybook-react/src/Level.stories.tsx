import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoLevel } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoLevel>;

const meta: Meta<Args> = {
  title: 'Smart home/Level',
  ...describeReact('neo-level'),
  args: { label: 'Target humidity', heading: 'Humidify to', target: 48, current: 42, min: 30, max: 70, step: 1, unit: '%', note: 'Tank lasts until Friday', disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoLevel {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Bathtub: StoryObj<Args> = { args: { label: 'Bathtub', heading: 'Fill to', target: 140, current: 60, min: 0, max: 180, step: 5, unit: 'l', note: 'Full in 9 minutes' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
