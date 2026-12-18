import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NEO, NeoMenuItem } from '@stuff-by-toby/neo-angular';
import { icons } from '../../storybook-shared/describe';
import { bind, describeAngular, icon } from './describe';

type Args = Pick<NeoMenuItem, 'value' | 'danger' | 'disabled'> & { text: string };

const meta: Meta<Args> = {
  title: 'Menu item',
  component: NeoMenuItem,
  decorators: [moduleMetadata({ imports: [...NEO] })],
  ...describeAngular('neo-menu-item'),
  args: { text: 'Unpair', value: 'unpair', danger: true, disabled: false },
  render: (args) => ({
    props: args,
    template: `<div class="room"><neo-menu>
  <neo-button slot="trigger">Open the menu</neo-button>
  <neo-menu-item ${bind(args)}>${icon(icons.unpair, 'icon')}{{ text }}</neo-menu-item>
</neo-menu></div>`,
  }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
