import type { Meta, StoryObj } from '@storybook/angular';
import { NeoFloorPlan } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { rooms } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoFloorPlan> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Smart home/Floor plan',
  component: NeoFloorPlan,
  ...describeAngular('neo-floor-plan'),
  args: { label: 'Floor plan', rooms, lit: ['living', 'hall'], disabled: false, flat: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 760px"><neo-floor-plan ${bind(args)}></neo-floor-plan></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
