import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoTable } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { deviceColumns, deviceRows } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoTable>;

const meta: Meta<Args> = {
  title: 'Data display/Table',
  ...describeReact('neo-table'),
  args: { label: 'Heating devices', columns: deviceColumns, rows: deviceRows, sortKey: 'device', sortDirection: 'ascending', selectable: false, selected: [], flat: false, manual: false, empty: '', onSort: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 1000 }}><NeoTable {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** A box in front of each row, and one in the heading for all of them. */
export const Selectable: StoryObj<Args> = { args: { selectable: true, selected: ['study'] } };

/** No rows yet. */
export const Empty: StoryObj<Args> = { args: { rows: [], empty: 'No devices in this room yet' } };

/** Too narrow for columns: each row is a card, and the sortable headings are buttons above. */
export const Phone: StoryObj<Args> = { args: { selectable: true }, render: (args) => <div style={{ maxWidth: 360 }}><NeoTable {...args} /></div> };
