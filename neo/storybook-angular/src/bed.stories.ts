import type { Meta, StoryObj } from '@storybook/angular';
import { NeoBed } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bedPositions, bedSides } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoBed> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Bed and blanket',
  component: NeoBed,
  ...describeAngular('neo-bed'),
  args: { label: 'Bed', positions: bedPositions, position: 'read', sides: bedSides, warmths: 5, prewarm: true, prewarmTime: '22:30', disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-bed ${bind(args)}></neo-bed></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Blanket: StoryObj<Args> = { args: { positions: [], sides: [{ value: 'all', label: 'Blanket', warmth: 2 }] } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
