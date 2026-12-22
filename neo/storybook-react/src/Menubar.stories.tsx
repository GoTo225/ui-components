import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoMenubar } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { menubarEntries } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoMenubar>;

const meta: Meta<Args> = {
  title: 'Navigation/Menubar',
  ...describeReact('neo-menubar'),
  args: { label: 'Home app', entries: menubarEntries, onSelect: fn() },
  render: (args) => <div style={{ maxWidth: 900, minHeight: 360 }}><NeoMenubar {...args}><b slot="start" style={{ paddingInline: 8 }}>Home</b></NeoMenubar></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};
