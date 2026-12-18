import type { Meta, StoryObj } from '@storybook/angular';
import { NeoBarChart } from '@stuff-by-toby/neo-angular';
import { days, use } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoBarChart>;

const meta: Meta<Args> = {
  title: 'Dashboard/Bar chart',
  component: NeoBarChart,
  ...describeAngular('neo-bar-chart'),
  args: { label: 'Consumption', labels: days, series: use, unit: 'kWh', digits: 1, layout: 'stacked', table: false },
  render: (args) => ({ props: args, template: `<div style="max-width: 640px"><neo-bar-chart ${bind(args)}></neo-bar-chart></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const SideBySide: StoryObj<Args> = { args: { layout: 'grouped' } };

export const OneSeries: StoryObj<Args> = { args: { series: use.slice(0, 1) } };

export const AsATable: StoryObj<Args> = { args: { table: true } };
