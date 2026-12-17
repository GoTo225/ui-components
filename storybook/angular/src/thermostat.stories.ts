import type { Meta, StoryObj } from '@storybook/angular';
import { NeoThermostat } from 'neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoThermostat> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Thermostat',
  component: NeoThermostat,
  ...describeAngular('neo-thermostat'),
  args: { label: 'Living room', target: 21.5, current: 20, min: 10, max: 30, step: 0.5, unit: '°', mode: 'heat', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-thermostat ${bind(args)}></neo-thermostat></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Cooling: StoryObj<Args> = { args: { mode: 'cool', target: 22, current: 25 } };

export const Off: StoryObj<Args> = { args: { mode: 'off' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
