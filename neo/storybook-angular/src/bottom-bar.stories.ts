import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoBottomBar } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { phonePlaces } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoBottomBar, 'neoNavigate'>> & Record<string, unknown>;

const meta: Meta<Args> = {
  title: 'Navigation/BottomBar',
  component: NeoBottomBar,
  ...describeAngular('neo-bottom-bar'),
  args: { label: 'Main', items: phonePlaces, value: 'home', fixed: false, neoNavigate: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-bottom-bar ${bind(args)}></neo-bottom-bar></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Three places, the fewest it is for. */
export const Three: StoryObj<Args> = { args: { items: phonePlaces.slice(0, 3) } };
