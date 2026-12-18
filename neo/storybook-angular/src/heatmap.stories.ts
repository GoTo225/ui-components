import type { Meta, StoryObj } from '@storybook/angular';
import { NeoHeatmap } from '@stuff-by-toby/neo-angular';
import { days, heat, heatHours } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoHeatmap>;

const meta: Meta<Args> = {
  title: 'Dashboard/Heatmap',
  component: NeoHeatmap,
  ...describeAngular('neo-heatmap'),
  args: { label: 'When energy is used', rows: days, columns: heatHours, values: heat, unit: 'kWh', note: 'Busiest from 18:00 to 20:00' },
  render: (args) => ({ props: args, template: `<div style="max-width: 640px"><neo-heatmap ${bind(args)}></neo-heatmap></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
