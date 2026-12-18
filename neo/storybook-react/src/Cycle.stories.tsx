import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCycle } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoCycle>;

const meta: Meta<Args> = {
  title: 'Smart home/Cycle',
  ...describeReact('neo-cycle'),
  args: { label: 'Washing machine', state: 'running', remaining: 38, progress: 62, steps: ['Wash', 'Rinse', 'Spin', 'Dry'], step: 1, stepProgress: 45, note: '', disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoCycle {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Ready: StoryObj<Args> = { args: { state: 'ready', remaining: 98, note: 'Cotton, 40°' } };

export const Paused: StoryObj<Args> = { args: { state: 'paused' } };

export const Done: StoryObj<Args> = { args: { state: 'done' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
