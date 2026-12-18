import type { Meta, StoryObj } from '@storybook/angular';
import { NeoStat } from '@stuff-by-toby/neo-angular';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoStat>;

const meta: Meta<Args> = {
  title: 'Dashboard/Stat',
  component: NeoStat,
  ...describeAngular('neo-stat'),
  args: { value: 44.8, digits: 1, unit: 'kWh', change: '3.1 kWh less than last week', trend: 'down', bad: false },
  render: (args) => ({ props: args, template: `<div style="max-width: 280px"><neo-stat ${bind(args)}></neo-stat></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const BadNews: StoryObj<Args> = { args: { value: 13.89, digits: 2, unit: '€', change: '0.97 € more than last week', trend: 'up', bad: true } };
