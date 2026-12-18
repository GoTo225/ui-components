import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoHeatmap } from '@stuff-by-toby/neo-react';
import { days, heat, heatHours } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoHeatmap>;

const meta: Meta<Args> = {
  title: 'Dashboard/Heatmap',
  ...describeReact('neo-heatmap'),
  args: { label: 'When energy is used', rows: days, columns: heatHours, values: heat, unit: 'kWh', note: 'Busiest from 18:00 to 20:00' },
  render: (args) => <div style={{ maxWidth: 640 }}><NeoHeatmap {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};
