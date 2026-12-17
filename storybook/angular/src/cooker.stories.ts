import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCooker } from 'neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCooker> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Cooker',
  component: NeoCooker,
  ...describeAngular('neo-cooker'),
  args: { label: 'Oven', temperature: 180, min: 50, max: 250, step: 5, unit: '°', mode: 'Fan', modes: ['Fan', 'Top', 'Grill'], timer: 35, maxTimer: 120, running: false, note: '', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-cooker ${bind(args)}></neo-cooker></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const HeatingUp: StoryObj<Args> = { args: { running: true, note: '120° now' } };

export const Kettle: StoryObj<Args> = { args: { label: 'Kettle', temperature: 95, min: 60, max: 100, modes: [], timer: undefined } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
