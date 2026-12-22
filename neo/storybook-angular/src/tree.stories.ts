import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoTree } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { houseDevices } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoTree, 'neoExpand'>> & Record<string, unknown>;

const meta: Meta<Args> = {
  title: 'Data display/Tree',
  component: NeoTree,
  ...describeAngular('neo-tree'),
  args: { label: 'House', items: houseDevices, value: 'kitchen-sensor', expanded: [], change: fn(), neoExpand: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-tree ${bind(args)}></neo-tree></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Everything folded up but the first floor. */
export const Folded: StoryObj<Args> = { args: { value: '', expanded: ['first'] } };
