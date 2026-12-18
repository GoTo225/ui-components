import type { Meta, StoryObj } from '@storybook/angular';
import { NeoLevel } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoLevel> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Level',
  component: NeoLevel,
  ...describeAngular('neo-level'),
  args: { label: 'Target humidity', heading: 'Humidify to', target: 48, current: 42, min: 30, max: 70, step: 1, unit: '%', note: 'Tank lasts until Friday', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-level ${bind(args)}></neo-level></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Bathtub: StoryObj<Args> = { args: { label: 'Bathtub', heading: 'Fill to', target: 140, current: 60, min: 0, max: 180, step: 5, unit: 'l', note: 'Full in 9 minutes' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
