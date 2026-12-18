import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCycle } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCycle> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Cycle',
  component: NeoCycle,
  ...describeAngular('neo-cycle'),
  args: { label: 'Washing machine', state: 'running', remaining: 38, progress: 62, steps: ['Wash', 'Rinse', 'Spin', 'Dry'], step: 1, stepProgress: 45, note: '', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-cycle ${bind(args)}></neo-cycle></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Ready: StoryObj<Args> = { args: { state: 'ready', remaining: 98, note: 'Cotton, 40°' } };

export const Paused: StoryObj<Args> = { args: { state: 'paused' } };

export const Done: StoryObj<Args> = { args: { state: 'done' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
