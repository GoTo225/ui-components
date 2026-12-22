import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoTable } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { deviceColumns, deviceRows } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoTable, 'neoSort'>> & Record<string, unknown>;

const meta: Meta<Args> = {
  title: 'Data display/Table',
  component: NeoTable,
  ...describeAngular('neo-table'),
  args: { label: 'Heating devices', columns: deviceColumns, rows: deviceRows, sortKey: 'device', sortDirection: 'ascending', selectable: false, selected: [], flat: false, manual: false, empty: '', neoSort: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 1000px"><neo-table ${bind(args)}></neo-table></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** A box in front of each row, and one in the heading for all of them. */
export const Selectable: StoryObj<Args> = { args: { selectable: true, selected: ['study'] } };

/** No rows yet. */
export const Empty: StoryObj<Args> = { args: { rows: [], empty: 'No devices in this room yet' } };

/** Too narrow for columns: each row is a card, and the sortable headings are buttons above. */
export const Phone: StoryObj<Args> = { args: { selectable: true }, render: (args) => ({ props: args, template: `<div style="max-width: 360px"><neo-table ${bind(args)}></neo-table></div>` }) };
