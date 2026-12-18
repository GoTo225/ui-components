import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCodeInput } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCodeInput> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Code input',
  component: NeoCodeInput,
  ...describeAngular('neo-code-input'),
  args: { label: 'Pairing code', value: '407', length: 6, type: 'number', hint: '', error: '', fix: '', name: 'code', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-code-input ${bind(args)}></neo-code-input></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Letters: StoryObj<Args> = { args: { type: 'text', length: 4, value: 'K7' } };

export const WithError: StoryObj<Args> = { args: { error: 'The hub shows another code', value: '407182' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
