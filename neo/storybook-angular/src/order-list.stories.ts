import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoOrderList } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { warmUp } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoOrderList> & Record<string, unknown>;

const meta: Meta<Args> = {
  title: 'Data display/OrderList',
  component: NeoOrderList,
  ...describeAngular('neo-order-list'),
  args: { label: 'Warm-up order', items: warmUp, change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-order-list ${bind(args)}></neo-order-list></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

