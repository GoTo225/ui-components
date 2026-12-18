import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoListbox } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { devices, plans } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoListbox>;

const meta: Meta<Args> = {
  title: 'Forms/Listbox',
  ...describeReact('neo-listbox'),
  args: { label: 'Heating plan', value: 'scheduled', options: plans, hint: '', error: '', fix: '', name: 'plan', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoListbox {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Long: StoryObj<Args> = { args: { label: 'Device', options: devices, value: 'Kitchen sensor' } };

export const NothingChosen: StoryObj<Args> = { args: { value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'Choose another plan' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
