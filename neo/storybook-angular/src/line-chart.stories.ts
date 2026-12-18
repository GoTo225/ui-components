import type { Meta, StoryObj } from '@storybook/angular';
import { NeoLineChart } from '@stuff-by-toby/neo-angular';
import { days, temperature, humidity, hours } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoLineChart>;

const meta: Meta<Args> = {
  title: 'Dashboard/Line chart',
  component: NeoLineChart,
  ...describeAngular('neo-line-chart'),
  args: { label: 'Temperature', labels: days, series: temperature, unit: '°C', digits: 1, table: false },
  render: (args) => ({ props: args, template: `<div style="max-width: 640px"><neo-line-chart ${bind(args)}></neo-line-chart></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const WithALimit: StoryObj<Args> = { args: { label: 'Humidity', labels: hours, series: humidity, unit: '%', digits: 0, limit: 60, min: 40, max: 80 } };

export const WithAGap: StoryObj<Args> = { args: { series: [{ name: 'Indoors', values: [21, 21.4, null, null, 20.8, 20.1, 20.4] }] } };
