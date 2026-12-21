import type { Meta, StoryObj } from '@storybook/angular';
import { NeoTap } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { amounts, waters, sprays } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoTap> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Faucet and shower',
  component: NeoTap,
  ...describeAngular('neo-tap'),
  args: { label: 'Kitchen faucet', kind: 'faucet', amounts, amount: '500', modes: waters, mode: 'warm', running: false, progress: 0, disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-tap ${bind(args)}></neo-tap></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Pouring: StoryObj<Args> = { args: { running: true, progress: 40 } };

export const Shower: StoryObj<Args> = { args: { label: 'Shower', kind: 'shower', modes: sprays, mode: 'normal', temperature: 38 } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
