import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCard, NeoContextMenu, NeoIcon, NeoMenuItem } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { contextItems } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoContextMenu>;

const meta: Meta<Args> = {
  title: 'Overlays/Context menu',
  ...describeReact('neo-context-menu'),
  args: { label: 'Living room', native: false, align: 'start', onSelect: fn(), onOpen: fn(), onClose: fn() },
  render: (args) => (
    <div style={{ maxWidth: 420 }}>
      <NeoContextMenu {...args}>
        <NeoCard depth="sunk" heading="Living room" note="Right-click, or press and hold" />
        {contextItems.flatMap((item) => [
          ...(item.danger ? [<hr key="line" slot="items" />] : []),
          <NeoMenuItem key={item.value} slot="items" value={item.value} danger={item.danger}><NeoIcon slot="icon" name={item.icon} />{item.label}</NeoMenuItem>,
        ])}
      </NeoContextMenu>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<Args> = {};
