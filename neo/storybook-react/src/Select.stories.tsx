import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSelect } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { units } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoSelect>;

const meta: Meta<Args> = {
  title: 'Forms/Select',
  ...describeReact('neo-select'),
  args: { label: 'Unit', value: 'c', options: units, placeholder: '', labelStyle: 'above', hint: '', error: '', fix: '', name: 'unit', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoSelect {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NothingChosen: StoryObj<Args> = { args: { value: '', placeholder: 'Choose a unit' } };

export const Floating: StoryObj<Args> = { args: { labelStyle: 'float', value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'Your hub needs Celsius', value: 'f' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
