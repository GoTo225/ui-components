import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoBreadcrumb } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { crumbs } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoBreadcrumb, 'neoNavigate'>> & Record<string, unknown>;

const meta: Meta<Args> = {
  title: 'Navigation/Breadcrumb',
  component: NeoBreadcrumb,
  ...describeAngular('neo-breadcrumb'),
  args: { items: crumbs, label: '', neoNavigate: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 720px"><neo-breadcrumb ${bind(args)}></neo-breadcrumb></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Too narrow for the whole way: the middle goes behind a button. */
export const Phone: StoryObj<Args> = { render: (args) => ({ props: args, template: `<div style="max-width: 340px"><neo-breadcrumb ${bind(args)}></neo-breadcrumb></div>` }) };
