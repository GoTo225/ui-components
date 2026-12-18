import type { Meta, StoryObj } from '@storybook/angular';
import { NeoSelect } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { units } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoSelect> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Select',
  component: NeoSelect,
  ...describeAngular('neo-select'),
  args: { label: 'Unit', value: 'c', options: units, placeholder: '', labelStyle: 'above', hint: '', error: '', fix: '', name: 'unit', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-select ${bind(args)}></neo-select></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NothingChosen: StoryObj<Args> = { args: { value: '', placeholder: 'Choose a unit' } };

export const Floating: StoryObj<Args> = { args: { labelStyle: 'float', value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'Your hub needs Celsius', value: 'f' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
