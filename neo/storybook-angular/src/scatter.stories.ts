import type { Meta, StoryObj } from '@storybook/angular';
import { NeoScatter } from '@stuff-by-toby/neo-angular';
import { weather } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoScatter>;

const meta: Meta<Args> = {
  title: 'Dashboard/Scatter',
  component: NeoScatter,
  ...describeAngular('neo-scatter'),
  args: { label: 'Heating and weather', points: weather, xLabel: 'Outside temperature', yLabel: 'kWh for heating', unit: 'kWh', xUnit: '°', digits: 1, table: false },
  render: (args) => ({ props: args, template: `<div style="max-width: 480px"><neo-scatter ${bind(args)}></neo-scatter></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const AsATable: StoryObj<Args> = { args: { table: true } };
