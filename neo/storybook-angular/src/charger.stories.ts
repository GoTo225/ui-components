import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCharger } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCharger> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Charger',
  component: NeoCharger,
  ...describeAngular('neo-charger'),
  args: { label: 'Car', level: 64, limit: 80, minLimit: 50, charging: true, night: true, note: 'Ready at 01:16', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-charger ${bind(args)}></neo-charger></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Waiting: StoryObj<Args> = { args: { charging: false, note: 'Starts at 23:00, ready at 01:16' } };

export const NearlyEmpty: StoryObj<Args> = { args: { level: 4 } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
