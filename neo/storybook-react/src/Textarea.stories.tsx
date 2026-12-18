import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoTextarea } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoTextarea>;

const meta: Meta<Args> = {
  title: 'Forms/Textarea',
  ...describeReact('neo-textarea'),
  args: { label: 'Note for the installer', value: 'The meter is behind the coats.', rows: 4, placeholder: '', readonly: false, minlength: undefined, maxlength: 160, autocomplete: '', labelStyle: 'above', hint: '', error: '', fix: '', name: 'note', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoTextarea {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const WithError: StoryObj<Args> = { args: { error: 'Say where the meter is', value: '' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
