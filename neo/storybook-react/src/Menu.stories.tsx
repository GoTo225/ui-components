import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoMenu, NeoMenuItem } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { icons, items } from '../../storybook-shared/describe';
import { describeReact } from './describe';
import { Icon } from './Icon';

type Args = ComponentProps<typeof NeoMenu> & { text: string };

const entries = items.flatMap((item) => [
  ...(item.danger ? [<hr key="line" />] : []),
  <NeoMenuItem key={item.value} value={item.value} danger={item.danger} disabled={item.disabled}>
    <Icon slot="icon" path={item.icon} />{item.label}
  </NeoMenuItem>,
]);

const meta: Meta<Args> = {
  title: 'Menu',
  ...describeReact('neo-menu'),
  args: { text: 'Device options', open: false, align: 'start', label: '', onSelect: fn(), onOpen: fn(), onClose: fn() },
  render: ({ text, ...args }) => (
    <div className="room">
      <NeoMenu {...args}>
        <NeoButton slot="trigger">{text}</NeoButton>
        {entries}
      </NeoMenu>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const FromAnIcon: StoryObj<Args> = {
  args: { label: 'Device options' },
  render: ({ text: _text, ...args }) => (
    <div className="room">
      <NeoMenu {...args}>
        <NeoButton slot="trigger" iconOnly aria-label="Device options"><Icon path={icons.more} /></NeoButton>
        {entries}
      </NeoMenu>
    </div>
  ),
};
