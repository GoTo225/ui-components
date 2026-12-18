import type { Meta, StoryObj } from '@storybook/angular';
import { NeoLock } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoLock> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Lock',
  component: NeoLock,
  ...describeAngular('neo-lock'),
  args: { label: 'Front door', locked: true, busy: false, disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-lock ${bind(args)}></neo-lock></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Unlocked: StoryObj<Args> = { args: { locked: false } };

export const Busy: StoryObj<Args> = { args: { busy: true } };
