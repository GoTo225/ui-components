import type { Meta, StoryObj } from '@storybook/angular';
import { NeoBrewer } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { drinks } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoBrewer> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Coffee maker',
  component: NeoBrewer,
  ...describeAngular('neo-brewer'),
  args: { label: 'Coffee maker', drinks, drink: 'coffee', strength: 3, strengths: 5, note: '120 ml', brewing: false, disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-brewer ${bind(args)}></neo-brewer></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Brewing: StoryObj<Args> = { args: { brewing: true } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
