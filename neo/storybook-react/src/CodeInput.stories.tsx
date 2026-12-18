import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCodeInput } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoCodeInput>;

const meta: Meta<Args> = {
  title: 'Forms/Code input',
  ...describeReact('neo-code-input'),
  args: { label: 'Pairing code', value: '407', length: 6, type: 'number', hint: '', error: '', fix: '', name: 'code', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoCodeInput {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Letters: StoryObj<Args> = { args: { type: 'text', length: 4, value: 'K7' } };

export const WithError: StoryObj<Args> = { args: { error: 'The hub shows another code', value: '407182' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
