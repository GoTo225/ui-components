import type { Meta, StoryObj } from '@storybook/angular';
import { NeoMultiples } from '@stuff-by-toby/neo-angular';
import { roomsDay } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoMultiples>;

const meta: Meta<Args> = {
  title: 'Dashboard/Multiples',
  component: NeoMultiples,
  ...describeAngular('neo-multiples'),
  args: { label: 'Rooms over the day', series: roomsDay, unit: '°', digits: 1, mark: 20 },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-multiples ${bind(args)}></neo-multiples></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
