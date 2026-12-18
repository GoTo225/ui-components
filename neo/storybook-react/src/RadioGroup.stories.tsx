import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoRadioGroup } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoRadioGroup>;

const meta: Meta<Args> = {
  title: 'Forms/Radio group',
  ...describeReact('neo-radio-group'),
  args: { label: 'Heating profile', value: 'Comfort', options: ['Comfort', 'Eco', 'Away'], row: false, hint: '', error: '', fix: '', name: 'profile', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoRadioGroup {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const SideBySide: StoryObj<Args> = { args: { row: true } };

export const WithError: StoryObj<Args> = { args: { value: '', error: 'Choose how warm it should be' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
