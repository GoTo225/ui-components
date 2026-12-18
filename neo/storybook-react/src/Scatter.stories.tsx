import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoScatter } from '@stuff-by-toby/neo-react';
import { weather } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoScatter>;

const meta: Meta<Args> = {
  title: 'Dashboard/Scatter',
  ...describeReact('neo-scatter'),
  args: { label: 'Heating and weather', points: weather, xLabel: 'Outside temperature', yLabel: 'kWh for heating', unit: 'kWh', xUnit: '°', digits: 1, table: false },
  render: (args) => <div style={{ maxWidth: 480 }}><NeoScatter {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const AsATable: StoryObj<Args> = { args: { table: true } };
