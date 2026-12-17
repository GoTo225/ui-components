import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCover } from 'neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCover> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Cover',
  component: NeoCover,
  ...describeAngular('neo-cover'),
  args: { label: 'Living room blind', kind: 'blind', closed: 55, tilt: 30, disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-cover ${bind(args)}></neo-cover></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Curtain: StoryObj<Args> = { args: { label: 'Bedroom curtain', kind: 'curtain', closed: 40 } };

export const GarageDoor: StoryObj<Args> = { args: { label: 'Garage door', kind: 'door', closed: 70 } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
