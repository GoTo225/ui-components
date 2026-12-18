import type { Meta, StoryObj } from '@storybook/angular';
import { NeoLight } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { colors } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoLight> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Light',
  component: NeoLight,
  ...describeAngular('neo-light'),
  args: { label: 'Ceiling light', on: true, brightness: 70, color: '#FFC873', colors, disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-light ${bind(args)}></neo-light></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Off: StoryObj<Args> = { args: { on: false } };

export const OnlyWhite: StoryObj<Args> = { args: { colors: [] } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
