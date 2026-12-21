import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoContextMenu } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { contextItems } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoContextMenu, 'neoSelect' | 'neoOpen' | 'neoClose'>> & Record<'neoSelect' | 'neoOpen' | 'neoClose', () => void>;

const meta: Meta<Args> = {
  title: 'Overlays/Context menu',
  component: NeoContextMenu,
  ...describeAngular('neo-context-menu'),
  args: { label: 'Living room', native: false, align: 'start', neoSelect: fn(), neoOpen: fn(), neoClose: fn() },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 420px"><neo-context-menu ${bind(args)}>
  <neo-card depth="sunk" heading="Living room" note="Right-click, or press and hold"></neo-card>
${contextItems.map((item) => `${item.danger ? '  <hr slot="items">\n' : ''}  <neo-menu-item slot="items" value="${item.value}"${item.danger ? ' danger' : ''}><neo-icon slot="icon" name="${item.icon}"></neo-icon>${item.label}</neo-menu-item>`).join('\n')}
</neo-context-menu></div>`,
  }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
