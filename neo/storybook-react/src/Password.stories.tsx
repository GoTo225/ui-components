import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoPassword } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoPassword>;

const meta: Meta<Args> = {
  title: 'Forms/Password',
  ...describeReact('neo-password'),
  args: { label: 'New password', value: 'lamp-Moss-42', strength: true, placeholder: '', readonly: false, minlength: undefined, maxlength: undefined, autocomplete: 'new-password', labelStyle: 'above', hint: '', error: '', fix: '', name: 'secret', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoPassword {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const SignIn: StoryObj<Args> = { args: { label: 'Password', strength: false, autocomplete: 'current-password' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
