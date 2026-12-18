import type { Meta, StoryObj } from '@storybook/angular';
import { NeoRange } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoRange> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Range',
  component: NeoRange,
  ...describeAngular('neo-range'),
  args: { label: 'Allowed temperature', start: 18, end: 23.5, min: 10, max: 30, step: 0.5, unit: '°', name: 'allowed', disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-range ${bind(args)}></neo-range></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Percent: StoryObj<Args> = { args: { label: 'Battery', start: 20, end: 80, min: 0, max: 100, step: 1, unit: '%' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
