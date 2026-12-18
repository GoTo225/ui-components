import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoMenu, NeoMenuItem } from '@stuff-by-toby/neo-react';
import { icons } from '../../storybook-shared/describe';
import { describeReact } from './describe';
import { Icon } from './Icon';

type Args = ComponentProps<typeof NeoMenuItem> & { text: string };

const meta: Meta<Args> = {
  title: 'Menu item',
  ...describeReact('neo-menu-item'),
  args: { text: 'Unpair', value: 'unpair', danger: true, disabled: false },
  render: ({ text, ...args }) => (
    <div className="room">
      <NeoMenu>
        <NeoButton slot="trigger">Open the menu</NeoButton>
        <NeoMenuItem {...args}><Icon slot="icon" path={icons.unpair} />{text}</NeoMenuItem>
      </NeoMenu>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<Args> = {};
