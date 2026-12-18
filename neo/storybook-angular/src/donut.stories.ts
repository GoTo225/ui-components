import type { Meta, StoryObj } from '@storybook/angular';
import { NeoDonut } from '@stuff-by-toby/neo-angular';
import { parts } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoDonut>;

const meta: Meta<Args> = {
  title: 'Dashboard/Donut',
  component: NeoDonut,
  ...describeAngular('neo-donut'),
  args: { label: 'Where it goes', parts, unit: 'kWh', digits: 1 },
  render: (args) => ({ props: args, template: `<div style="max-width: 360px"><neo-donut ${bind(args)}></neo-donut></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};
