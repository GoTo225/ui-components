import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoFilterBar } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { filters } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoFilterBar>;

const meta: Meta<Args> = {
  title: 'Dashboard/Filter bar',
  ...describeReact('neo-filter-bar'),
  args: { label: 'Filters', filters, active: ['kitchen', 'offline'], disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 640 }}><NeoFilterBar {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const None: StoryObj<Args> = { args: { active: [] } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
