import type { Meta, StoryObj } from '@storybook/angular';
import { NeoSpanChart } from '@stuff-by-toby/neo-angular';
import { spans } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoSpanChart>;

const meta: Meta<Args> = {
  title: 'Dashboard/Span chart',
  component: NeoSpanChart,
  ...describeAngular('neo-span-chart'),
  args: { label: 'Coldest to warmest', spans, unit: '°', digits: 1, min: 14, max: 24 },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-span-chart ${bind(args)}></neo-span-chart></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const WithoutAValueNow: StoryObj<Args> = { args: { spans: spans.map(({ name, low, high }) => ({ name, low, high })) } };
