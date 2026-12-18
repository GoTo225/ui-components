import type { Meta, StoryObj } from '@storybook/angular';
import { NeoFan } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoFan> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Fan',
  component: NeoFan,
  ...describeAngular('neo-fan'),
  args: { label: 'Bedroom fan', speed: '2', levels: 3, automatic: true, swing: true, note: 'Bedroom, 23.4°', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-fan ${bind(args)}></neo-fan></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Off: StoryObj<Args> = { args: { speed: 'off' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
