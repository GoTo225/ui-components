import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NEO, NeoMenu } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { icons, items } from '../../storybook-shared/describe';
import { bind, describeAngular, icon } from './describe';

type Args = Pick<NeoMenu, 'open' | 'align' | 'label'> & { text: string; neoSelect: () => void; neoOpen: () => void; neoClose: () => void };

const entries = items
  .map((item) => `${item.danger ? '  <hr>\n' : ''}  <neo-menu-item value="${item.value}"${item.danger ? ' danger' : ''}${item.disabled ? ' disabled' : ''}>${icon(item.icon, 'icon')}${item.label}</neo-menu-item>`)
  .join('\n');

const meta: Meta<Args> = {
  title: 'Menu',
  component: NeoMenu,
  decorators: [moduleMetadata({ imports: [...NEO] })],
  ...describeAngular('neo-menu'),
  args: { text: 'Device options', open: false, align: 'start', label: '', neoSelect: fn(), neoOpen: fn(), neoClose: fn() },
  render: (args) => ({
    props: args,
    template: `<div class="room"><neo-menu ${bind(args)}>
  <neo-button slot="trigger">{{ text }}</neo-button>
${entries}
</neo-menu></div>`,
  }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const FromAnIcon: StoryObj<Args> = {
  args: { label: 'Device options' },
  render: (args) => ({
    props: args,
    template: `<div class="room"><neo-menu ${bind(args)}>
  <neo-button slot="trigger" iconOnly aria-label="Device options">${icon(icons.more)}</neo-button>
${entries}
</neo-menu></div>`,
  }),
};
