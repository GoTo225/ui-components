import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoRange } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoRange>;

const meta: Meta<Args> = {
  title: 'Forms/Range',
  ...describeReact('neo-range'),
  args: { label: 'Allowed temperature', start: 18, end: 23.5, min: 10, max: 30, step: 0.5, unit: '°', name: 'allowed', disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoRange {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Percent: StoryObj<Args> = { args: { label: 'Battery', start: 20, end: 80, min: 0, max: 100, step: 1, unit: '%' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
