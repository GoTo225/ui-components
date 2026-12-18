import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoBarChart } from '@stuff-by-toby/neo-react';
import { days, use } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoBarChart>;

const meta: Meta<Args> = {
  title: 'Dashboard/Bar chart',
  ...describeReact('neo-bar-chart'),
  args: { label: 'Consumption', labels: days, series: use, unit: 'kWh', digits: 1, layout: 'stacked', table: false },
  render: (args) => <div style={{ maxWidth: 640 }}><NeoBarChart {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const SideBySide: StoryObj<Args> = { args: { layout: 'grouped' } };

export const OneSeries: StoryObj<Args> = { args: { series: use.slice(0, 1) } };

export const AsATable: StoryObj<Args> = { args: { table: true } };
