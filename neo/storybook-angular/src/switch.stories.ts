import type { Meta, StoryObj } from '@storybook/angular';
import { NeoSwitch } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Pick<NeoSwitch, 'checked' | 'disabled' | 'required' | 'name' | 'value'> & { text: string; change: () => void; input: () => void };

const meta: Meta<Args> = {
  title: 'Switch',
  component: NeoSwitch,
  ...describeAngular('neo-switch'),
  args: { text: 'Night mode', checked: false, disabled: false, required: false, name: 'night', value: 'on', change: fn(), input: fn() },
  render: (args) => ({ props: args, template: `<neo-switch ${bind(args)}>{{ text }}</neo-switch>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const States: StoryObj<Args> = {
  render: () => ({
    template: `<div class="stack">
  <neo-switch>Off</neo-switch>
  <neo-switch checked>On</neo-switch>
  <neo-switch disabled>Off, disabled</neo-switch>
  <neo-switch checked disabled>On, disabled</neo-switch>
</div>`,
  }),
};
