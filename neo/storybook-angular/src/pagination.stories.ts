import { type Meta, type StoryObj } from '@storybook/angular';
import { NeoPagination } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { events } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoPagination, 'neoNavigate'>> & Record<string, unknown>;

const meta: Meta<Args> = {
  title: 'Navigation/Pagination',
  component: NeoPagination,
  ...describeAngular('neo-pagination'),
  args: { label: 'Event log pages', total: 240, size: 10, page: 7, change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 640px"><neo-pagination ${bind(args)}></neo-pagination></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Few pages: every number shows. */
export const Few: StoryObj<Args> = { args: { total: events.length * 5, page: 2 } };

/** Too narrow for the numbers. */
export const Phone: StoryObj<Args> = { render: (args) => ({ props: args, template: `<div style="max-width: 320px"><neo-pagination ${bind(args)}></neo-pagination></div>` }) };
