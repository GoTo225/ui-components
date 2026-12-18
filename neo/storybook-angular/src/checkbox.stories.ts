import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCheckbox } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Pick<NeoCheckbox, 'checked' | 'disabled' | 'required' | 'name' | 'value'> & { text: string; change: () => void; input: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Checkbox',
  component: NeoCheckbox,
  ...describeAngular('neo-checkbox'),
  args: { text: 'Weekdays', checked: false, disabled: false, required: false, name: 'days', value: 'on', change: fn(), input: fn() },
  render: (args) => ({ props: args, template: `<neo-checkbox ${bind(args)}>{{ text }}</neo-checkbox>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const States: StoryObj<Args> = {
  render: () => ({
    template: `<div class="stack">
  <neo-checkbox>Off</neo-checkbox>
  <neo-checkbox checked>On</neo-checkbox>
  <neo-checkbox disabled>Off, disabled</neo-checkbox>
  <neo-checkbox checked disabled>On, disabled</neo-checkbox>
</div>`,
  }),
};
