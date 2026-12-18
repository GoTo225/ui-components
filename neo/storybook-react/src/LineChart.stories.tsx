import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoLineChart } from '@stuff-by-toby/neo-react';
import { days, temperature, humidity, hours } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoLineChart>;

const meta: Meta<Args> = {
  title: 'Dashboard/Line chart',
  ...describeReact('neo-line-chart'),
  args: { label: 'Temperature', labels: days, series: temperature, unit: '°C', digits: 1, table: false },
  render: (args) => <div style={{ maxWidth: 640 }}><NeoLineChart {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const WithALimit: StoryObj<Args> = { args: { label: 'Humidity', labels: hours, series: humidity, unit: '%', digits: 0, limit: 60, min: 40, max: 80 } };

export const WithAGap: StoryObj<Args> = { args: { series: [{ name: 'Indoors', values: [21, 21.4, null, null, 20.8, 20.1, 20.4] }] } };
