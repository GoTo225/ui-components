import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoPickList } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { homeScreen } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoPickList> & Record<string, unknown>;

const meta: Meta<Args> = {
  title: 'Data display/PickList',
  component: NeoPickList,
  ...describeAngular('neo-pick-list'),
  args: { label: 'Home screen', options: homeScreen, value: ['lights', 'heating'], sourceLabel: 'Available', targetLabel: 'Home screen', change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 760px"><neo-pick-list ${bind(args)}></neo-pick-list></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Too narrow for two columns: the lists stand one above the other. */
export const Phone: StoryObj<Args> = { render: (args) => ({ props: args, template: `<div style="max-width: 360px"><neo-pick-list ${bind(args)}></neo-pick-list></div>` }) };
