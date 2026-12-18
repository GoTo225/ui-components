import type { Meta, StoryObj } from '@storybook/angular';
import { NeoDispenser } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoDispenser, 'neoDispense'>> & Record<'input' | 'change' | 'neoDispense', () => void>;

const meta: Meta<Args> = {
  title: 'Smart home/Dispenser',
  component: NeoDispenser,
  ...describeAngular('neo-dispenser'),
  args: { label: 'Pet feeder', amount: 2, min: 1, max: 10, portion: 12, unit: 'g', action: 'Feed now', note: 'Last fed at 07:15, 24 g.', busy: false, disabled: false, flat: false, input: fn(), change: fn(), neoDispense: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-dispenser ${bind(args)}></neo-dispenser></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Busy: StoryObj<Args> = { args: { busy: true } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
