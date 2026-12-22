import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoPagination } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { events } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoPagination>;

const meta: Meta<Args> = {
  title: 'Navigation/Pagination',
  ...describeReact('neo-pagination'),
  args: { label: 'Event log pages', total: 240, size: 10, page: 7, onChange: fn() },
  render: (args) => <div style={{ maxWidth: 640 }}><NeoPagination {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Few pages: every number shows. */
export const Few: StoryObj<Args> = { args: { total: events.length * 5, page: 2 } };

/** Too narrow for the numbers. */
export const Phone: StoryObj<Args> = { render: (args) => <div style={{ maxWidth: 320 }}><NeoPagination {...args} /></div> };
