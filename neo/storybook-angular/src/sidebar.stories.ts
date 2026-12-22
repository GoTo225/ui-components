import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoSidebar } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { sidePlaces } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoSidebar, 'neoNavigate' | 'neoToggle'>> & { neoNavigate: () => void; neoToggle: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Navigation/Sidebar',
  component: NeoSidebar,
  ...describeAngular('neo-sidebar'),
  args: { label: 'Places', items: sidePlaces, value: 'kitchen', collapsed: false, collapsible: true, flat: false, neoNavigate: fn(), neoToggle: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="height: 600px; display: flex"><neo-sidebar ${bind(args)}><b slot="header" style="padding: 4px 16px 10px; font-size: 18px">Home</b></neo-sidebar></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Only the icons; a group opens its places beside the rail. */
export const Rail: StoryObj<Args> = { args: { collapsed: true } };
