import type { Meta, StoryObj } from '@storybook/angular';
import { NeoListbox } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { devices, plans } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoListbox> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Listbox',
  component: NeoListbox,
  ...describeAngular('neo-listbox'),
  args: { label: 'Heating plan', value: 'scheduled', options: plans, hint: '', error: '', fix: '', name: 'plan', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-listbox ${bind(args)}></neo-listbox></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Long: StoryObj<Args> = { args: { label: 'Device', options: devices, value: 'Kitchen sensor' } };

export const NothingChosen: StoryObj<Args> = { args: { value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'Choose another plan' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
