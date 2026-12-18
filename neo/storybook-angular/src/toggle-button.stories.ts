import type { Meta, StoryObj } from '@storybook/angular';
import { NeoToggleButton } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoToggleButton, 'change'>> & { text: string; change: () => void };

const meta: Meta<Args> = {
  title: 'Toggle button',
  component: NeoToggleButton,
  ...describeAngular('neo-toggle-button'),
  args: { text: 'Child lock', pressed: true, iconOnly: false, name: '', value: 'on', disabled: false, change: fn() },
  render: (args) => ({ props: args, template: `<neo-toggle-button ${bind(args)}>{{ text }}</neo-toggle-button>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Up: StoryObj<Args> = { args: { pressed: false } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
