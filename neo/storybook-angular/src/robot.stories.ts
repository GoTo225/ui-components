import type { Meta, StoryObj } from '@storybook/angular';
import { NeoRobot } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoRobot, 'neoFind'>> & Record<'input' | 'change' | 'neoFind', () => void>;

const meta: Meta<Args> = {
  title: 'Smart home/Robot',
  component: NeoRobot,
  ...describeAngular('neo-robot'),
  args: { label: 'Robot vacuum', state: 'cleaning', rooms: ['Living room', 'Kitchen', 'Hall', 'Study'], selected: ['Living room', 'Kitchen'], battery: 76, note: '', disabled: false, flat: false, input: fn(), change: fn(), neoFind: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-robot ${bind(args)}></neo-robot></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const AtTheDock: StoryObj<Args> = { args: { state: 'docked', selected: [], battery: 100 } };

export const Stuck: StoryObj<Args> = { args: { state: 'error', note: 'Stuck under the sofa' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
