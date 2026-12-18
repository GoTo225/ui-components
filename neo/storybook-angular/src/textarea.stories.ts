import type { Meta, StoryObj } from '@storybook/angular';
import { NeoTextarea } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoTextarea> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Textarea',
  component: NeoTextarea,
  ...describeAngular('neo-textarea'),
  args: { label: 'Note for the installer', value: 'The meter is behind the coats.', rows: 4, placeholder: '', readonly: false, minlength: undefined, maxlength: 160, autocomplete: '', labelStyle: 'above', hint: '', error: '', fix: '', name: 'note', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-textarea ${bind(args)}></neo-textarea></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const WithError: StoryObj<Args> = { args: { error: 'Say where the meter is', value: '' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
