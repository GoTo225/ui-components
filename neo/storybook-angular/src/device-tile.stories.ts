import type { Meta, StoryObj } from '@storybook/angular';
import { NeoDeviceTile } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoDeviceTile> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Device tile',
  component: NeoDeviceTile,
  ...describeAngular('neo-device-tile'),
  args: { label: 'Floor lamp', status: 'At 60 %', offStatus: '', icon: 'lamp', on: true, offline: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 170px"><neo-device-tile ${bind(args)}></neo-device-tile></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Off: StoryObj<Args> = { args: { on: false } };

export const Offline: StoryObj<Args> = { args: { offline: true } };
