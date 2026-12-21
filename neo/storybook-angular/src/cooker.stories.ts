import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCooker } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { cookProgrammes, pressures } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCooker> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Cooker',
  component: NeoCooker,
  ...describeAngular('neo-cooker'),
  args: { label: 'Oven', temperature: 180, kind: 'oven', mode: 'Fan', modes: ['Fan', 'Top', 'Grill'], timer: 35, running: false, note: '', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-cooker ${bind(args)}></neo-cooker></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const HeatingUp: StoryObj<Args> = { args: { running: true, note: '120° now' } };

export const Kettle: StoryObj<Args> = { args: { label: 'Kettle', kind: 'kettle', temperature: 95, modes: [], timer: undefined } };

export const Microwave: StoryObj<Args> = { args: { label: 'Microwave', kind: 'microwave', temperature: 600, modes: [], timer: 4 } };

export const Fryer: StoryObj<Args> = { args: { label: 'Air fryer', kind: 'fryer', modes: [], timer: 18 } };

export const WaterBath: StoryObj<Args> = { args: { label: 'Water bath', kind: 'waterbath', temperature: 56.5, modes: [], timer: 90 } };

export const Multicooker: StoryObj<Args> = { args: { label: 'Multicooker', kind: 'multicooker', modes: [], programmes: cookProgrammes, programme: 'pressure', pressures, pressure: 'low', timer: 20, pressurised: true } };

export const Dehydrator: StoryObj<Args> = { args: { label: 'Dehydrator', kind: 'dehydrator', temperature: 55, modes: [], timer: 480 } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
