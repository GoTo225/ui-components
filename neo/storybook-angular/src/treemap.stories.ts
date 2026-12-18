import type { Meta, StoryObj } from '@storybook/angular';
import { NeoTreemap } from '@stuff-by-toby/neo-angular';
import { users } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoTreemap>;

const meta: Meta<Args> = {
  title: 'Dashboard/Treemap',
  component: NeoTreemap,
  ...describeAngular('neo-treemap'),
  args: { label: 'Biggest users', parts: users, unit: 'kWh', digits: 1 },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-treemap ${bind(args)}></neo-treemap></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const ManyParts: StoryObj<Args> = { args: { parts: [...users, ...Array.from({ length: 12 }, (_, i) => ({ name: `Device ${i + 1}`, value: 2 / (i + 1) }))] } };
