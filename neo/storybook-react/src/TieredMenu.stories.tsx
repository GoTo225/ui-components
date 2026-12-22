import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoIcon, NeoTieredMenu } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { addEntries } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoTieredMenu>;

const meta: Meta<Args> = {
  title: 'Navigation/TieredMenu',
  ...describeReact('neo-tiered-menu'),
  args: { entries: addEntries, open: false, align: 'start', label: '', onSelect: fn(), onOpen: fn(), onClose: fn() },
  render: (args) => <div style={{ minHeight: 360 }}><NeoTieredMenu {...args}><NeoButton slot="trigger"><NeoIcon name="plus" />Add</NeoButton></NeoTieredMenu></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};
