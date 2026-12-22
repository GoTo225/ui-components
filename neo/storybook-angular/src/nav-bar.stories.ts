import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NeoButton, NeoIcon, NeoNavBar } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { places } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoNavBar, 'neoNavigate'>> & { neoNavigate: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Navigation/NavBar',
  component: NeoNavBar,
  decorators: [moduleMetadata({ imports: [NeoButton, NeoIcon] })],
  ...describeAngular('neo-nav-bar'),
  args: { label: 'Main', items: places, value: 'overview', neoNavigate: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 1100px"><neo-nav-bar ${bind(args)}><b slot="brand">Home</b><neo-button slot="actions" [iconOnly]="true" aria-label="Notifications"><neo-icon name="bell"></neo-icon></neo-button></neo-nav-bar></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Too narrow for the places: they go behind the Menu button. */
export const Phone: StoryObj<Args> = { render: (args) => ({ props: args, template: `<div style="max-width: 360px"><neo-nav-bar ${bind(args)}><b slot="brand">Home</b></neo-nav-bar></div>` }) };
