import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCooktop } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { cookZones } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCooktop> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Cooktop',
  component: NeoCooktop,
  ...describeAngular('neo-cooktop'),
  args: { label: 'Cooktop', zones: cookZones, levels: 9, locked: false, disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-cooktop ${bind(args)}></neo-cooktop></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Locked: StoryObj<Args> = { args: { locked: true } };

export const AllOff: StoryObj<Args> = { args: { zones: cookZones.map((zone) => ({ ...zone, level: 0, hot: false })) } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
