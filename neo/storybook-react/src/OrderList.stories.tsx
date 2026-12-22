import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoOrderList } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { warmUp } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoOrderList>;

const meta: Meta<Args> = {
  title: 'Data display/OrderList',
  ...describeReact('neo-order-list'),
  args: { label: 'Warm-up order', items: warmUp, onChange: fn() },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoOrderList {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};
