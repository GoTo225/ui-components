import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCombobox } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { devices } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoCombobox>;

const meta: Meta<Args> = {
  title: 'Forms/Combobox',
  ...describeReact('neo-combobox'),
  args: { label: 'Device', value: 'Kitchen sensor', options: devices, placeholder: 'Type to find it', free: false, unfiltered: false, labelStyle: 'above', hint: '', error: '', fix: '', name: 'device', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoCombobox {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NothingChosen: StoryObj<Args> = { args: { value: '' } };

export const AnyText: StoryObj<Args> = { args: { free: true, value: 'Something else', hint: 'Any text is fine' } };

export const Floating: StoryObj<Args> = { args: { labelStyle: 'float', value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'This one is offline' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
