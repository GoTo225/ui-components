import type { Meta, StoryObj } from '@storybook/angular';
import { NeoDimmer } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoDimmer> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Dimmer',
  component: NeoDimmer,
  ...describeAngular('neo-dimmer'),
  args: { label: 'Lamp', icon: 'lamp', value: 45, name: 'lamp', disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 90px"><neo-dimmer ${bind(args)}></neo-dimmer></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Off: StoryObj<Args> = { args: { value: 0 } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
