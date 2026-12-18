import type { Meta, StoryObj } from '@storybook/angular';
import { NeoPassword } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoPassword> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Password',
  component: NeoPassword,
  ...describeAngular('neo-password'),
  args: { label: 'New password', value: 'lamp-Moss-42', strength: true, placeholder: '', readonly: false, minlength: undefined, maxlength: undefined, autocomplete: 'new-password', labelStyle: 'above', hint: '', error: '', fix: '', name: 'secret', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-password ${bind(args)}></neo-password></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const SignIn: StoryObj<Args> = { args: { label: 'Password', strength: false, autocomplete: 'current-password' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
