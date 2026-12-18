import type { Meta, StoryObj } from '@storybook/angular';
import { NeoThermostat } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoThermostat> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Thermostat',
  component: NeoThermostat,
  ...describeAngular('neo-thermostat'),
  args: { label: 'Living room', target: 21.5, current: 20, kind: 'room', unit: '°', mode: 'heat', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-thermostat ${bind(args)}></neo-thermostat></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Cooling: StoryObj<Args> = { args: { mode: 'cool', target: 22, current: 25 } };

export const Off: StoryObj<Args> = { args: { mode: 'off' } };

export const Fridge: StoryObj<Args> = { args: { label: 'Fridge', kind: 'fridge', target: 4, current: 5 } };

export const Freezer: StoryObj<Args> = { args: { label: 'Freezer', kind: 'freezer', target: -18, current: -17 } };

export const Boiler: StoryObj<Args> = { args: { label: 'Hot water', kind: 'boiler', target: 55, current: 51 } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
