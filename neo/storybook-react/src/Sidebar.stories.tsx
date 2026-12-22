import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSidebar } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { sidePlaces } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoSidebar>;

const meta: Meta<Args> = {
  title: 'Navigation/Sidebar',
  ...describeReact('neo-sidebar'),
  args: { label: 'Places', items: sidePlaces, value: 'kitchen', collapsed: false, collapsible: true, flat: false, onNavigate: fn(), onChange: fn(), onToggle: fn() },
  render: (args) => <div style={{ height: 600, display: 'flex' }}><NeoSidebar {...args}><b slot="header" style={{ padding: '4px 16px 10px', fontSize: 18 }}>Home</b></NeoSidebar></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Only the icons; a group opens its places beside the rail. */
export const Rail: StoryObj<Args> = { args: { collapsed: true } };
