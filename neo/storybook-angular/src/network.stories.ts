import type { Meta, StoryObj } from '@storybook/angular';
import { NeoNetwork } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoNetwork, 'neoRestart'>> & Record<'input' | 'change' | 'neoRestart', () => void>;

const meta: Meta<Args> = {
  title: 'Smart home/Network',
  component: NeoNetwork,
  ...describeAngular('neo-network'),
  args: { label: 'Home network', online: true, note: '12 devices', guests: false, busy: false, disabled: false, flat: false, input: fn(), change: fn(), neoRestart: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-network ${bind(args)}></neo-network></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Offline: StoryObj<Args> = { args: { online: false, note: 'No signal since 14:10' } };

export const Restarting: StoryObj<Args> = { args: { busy: true, note: '' } };
