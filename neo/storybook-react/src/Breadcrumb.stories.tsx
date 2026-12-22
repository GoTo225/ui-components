import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoBreadcrumb } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { crumbs } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoBreadcrumb>;

const meta: Meta<Args> = {
  title: 'Navigation/Breadcrumb',
  ...describeReact('neo-breadcrumb'),
  args: { items: crumbs, label: '', onNavigate: fn() },
  render: (args) => <div style={{ maxWidth: 720 }}><NeoBreadcrumb {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Too narrow for the whole way: the middle goes behind a button. */
export const Phone: StoryObj<Args> = { render: (args) => <div style={{ maxWidth: 340 }}><NeoBreadcrumb {...args} /></div> };
