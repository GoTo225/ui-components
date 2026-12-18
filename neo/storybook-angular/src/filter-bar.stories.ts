import type { Meta, StoryObj } from '@storybook/angular';
import { NeoFilterBar } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { filters } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoFilterBar> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Dashboard/Filter bar',
  component: NeoFilterBar,
  ...describeAngular('neo-filter-bar'),
  args: { label: 'Filters', filters, active: ['kitchen', 'offline'], disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 640px"><neo-filter-bar ${bind(args)}></neo-filter-bar></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const None: StoryObj<Args> = { args: { active: [] } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
