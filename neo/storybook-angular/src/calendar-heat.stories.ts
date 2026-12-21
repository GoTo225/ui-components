import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCalendarHeat } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { daily, dailyStart } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCalendarHeat> & { change: () => void };

const meta: Meta<Args> = {
  title: 'Dashboard/Calendar heatmap',
  component: NeoCalendarHeat,
  ...describeAngular('neo-calendar-heat'),
  args: { label: 'Energy per day', values: daily, start: dailyStart, weeks: 16, unit: 'kWh', digits: 1, scale: 'sequential', note: 'Point at a day, or use the arrow keys', table: false, change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 640px"><neo-calendar-heat ${bind(args)}></neo-calendar-heat></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Two colours around the usual value of each weekday. */
export const AboveOrBelowNormal: StoryObj<Args> = { args: { scale: 'diverging' } };

export const AsATable: StoryObj<Args> = { args: { table: true } };
