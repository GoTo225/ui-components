import type { Meta, StoryObj } from '@storybook/angular';
import { NeoField } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoField> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Field',
  component: NeoField,
  ...describeAngular('neo-field'),
  args: { label: 'Room name', value: 'Study', type: 'text', placeholder: 'For example, Study', readonly: false, minlength: undefined, maxlength: undefined, autocomplete: '', labelStyle: 'above', pattern: '', icon: '', lead: '', unit: '', clearable: false, hint: '', error: '', fix: '', name: 'room', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-field ${bind(args)}></neo-field></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Floating: StoryObj<Args> = { args: { labelStyle: 'float', label: 'Owner', value: '', placeholder: '' } };

export const Inset: StoryObj<Args> = { args: { labelStyle: 'inset', label: 'Street', value: 'Lindenweg 4' } };

export const Search: StoryObj<Args> = { args: { label: 'Search devices', labelStyle: 'hidden', type: 'search', icon: 'search', clearable: true, value: 'lamp' } };

export const Group: StoryObj<Args> = { args: { label: 'Address', lead: 'https://', unit: '.local', value: 'haus' } };

export const WithHint: StoryObj<Args> = { args: { hint: 'Shown on every screen' } };

export const WithError: StoryObj<Args> = { args: { value: 'Kitchen', error: 'There is a kitchen already' } };

export const ReadOnly: StoryObj<Args> = { args: { readonly: true } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
