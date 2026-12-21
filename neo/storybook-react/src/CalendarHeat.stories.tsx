import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCalendarHeat } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { daily, dailyStart } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoCalendarHeat>;

const meta: Meta<Args> = {
  title: 'Dashboard/Calendar heatmap',
  ...describeReact('neo-calendar-heat'),
  args: { label: 'Energy per day', values: daily, start: dailyStart, weeks: 16, unit: 'kWh', digits: 1, scale: 'sequential', note: 'Point at a day, or use the arrow keys', table: false, onChange: fn() },
  render: (args) => <div style={{ maxWidth: 640 }}><NeoCalendarHeat {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Two colours around the usual value of each weekday. */
export const AboveOrBelowNormal: StoryObj<Args> = { args: { scale: 'diverging' } };

export const AsATable: StoryObj<Args> = { args: { table: true } };
