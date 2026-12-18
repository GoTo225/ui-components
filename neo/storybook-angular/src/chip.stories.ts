import type { Meta, StoryObj } from '@storybook/angular';
import { NeoChip } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<Omit<NeoChip, 'neoRemove'>> & { text: string; neoRemove: () => void };

const meta: Meta<Args> = {
  title: 'Chip',
  component: NeoChip,
  ...describeAngular('neo-chip'),
  args: { text: 'Upstairs', icon: 'home', removable: true, disabled: false, neoRemove: fn() },
  render: (args) => ({ props: args, template: `<neo-chip ${bind(args)}>{{ text }}</neo-chip>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const OnlyText: StoryObj<Args> = { args: { icon: '', removable: false } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
