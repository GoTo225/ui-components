import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoThermostat } from 'neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoThermostat>;

const meta: Meta<Args> = {
  title: 'Smart home/Thermostat',
  ...describeReact('neo-thermostat'),
  args: { label: 'Living room', target: 21.5, current: 20, min: 10, max: 30, step: 0.5, unit: '°', mode: 'heat', disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoThermostat {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Cooling: StoryObj<Args> = { args: { mode: 'cool', target: 22, current: 25 } };

export const Off: StoryObj<Args> = { args: { mode: 'off' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
