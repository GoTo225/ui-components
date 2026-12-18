import type { Meta, StoryObj } from '@storybook/angular';
import { NeoSparkline } from '@stuff-by-toby/neo-angular';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoSparkline>;

const meta: Meta<Args> = {
  title: 'Dashboard/Sparkline',
  component: NeoSparkline,
  ...describeAngular('neo-sparkline'),
  args: { values: [6.2, 5.5, 7.2, 6.9, 5.9, 7.6, 5.5], type: 'line', label: 'Energy for each day' },
  render: (args) => ({ props: args, template: `<div style="max-width: 220px"><neo-sparkline ${bind(args)}></neo-sparkline></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Bars: StoryObj<Args> = { args: { type: 'bar' } };

export const Goal: StoryObj<Args> = { args: { type: 'goal', values: [1, 1, 1, 0, 1, 1, 1, 1, 0, 1], label: '8 of 10 days' } };
