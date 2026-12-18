import type { Meta, StoryObj } from '@storybook/angular';
import { NeoRadioGroup } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoRadioGroup> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Radio group',
  component: NeoRadioGroup,
  ...describeAngular('neo-radio-group'),
  args: { label: 'Heating profile', value: 'Comfort', options: ['Comfort', 'Eco', 'Away'], row: false, hint: '', error: '', fix: '', name: 'profile', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-radio-group ${bind(args)}></neo-radio-group></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const SideBySide: StoryObj<Args> = { args: { row: true } };

export const WithError: StoryObj<Args> = { args: { value: '', error: 'Choose how warm it should be' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
