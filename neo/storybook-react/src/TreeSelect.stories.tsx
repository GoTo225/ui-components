import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoTreeSelect } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { house } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoTreeSelect>;

const meta: Meta<Args> = {
  title: 'Forms/Tree select',
  ...describeReact('neo-tree-select'),
  args: { label: 'Rooms to heat', value: ['hall', 'kitchen', 'living', 'study'], options: house, placeholder: 'Choose rooms', labelStyle: 'above', hint: '', error: '', fix: '', name: 'heat', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoTreeSelect {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NothingChosen: StoryObj<Args> = { args: { value: [] } };

export const WithError: StoryObj<Args> = { args: { error: 'The boiler is too small for that' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
