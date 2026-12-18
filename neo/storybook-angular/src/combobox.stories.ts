import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCombobox } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { devices } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCombobox> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Combobox',
  component: NeoCombobox,
  ...describeAngular('neo-combobox'),
  args: { label: 'Device', value: 'Kitchen sensor', options: devices, placeholder: 'Type to find it', free: false, unfiltered: false, labelStyle: 'above', hint: '', error: '', fix: '', name: 'device', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-combobox ${bind(args)}></neo-combobox></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NothingChosen: StoryObj<Args> = { args: { value: '' } };

export const AnyText: StoryObj<Args> = { args: { free: true, value: 'Something else', hint: 'Any text is fine' } };

export const Floating: StoryObj<Args> = { args: { labelStyle: 'float', value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'This one is offline' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
