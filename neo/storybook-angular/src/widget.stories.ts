import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { NeoSparkline, NeoStat, NeoWidget } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Pick<NeoWidget, 'heading' | 'note' | 'state' | 'message' | 'level' | 'flat'> & { neoRetry: () => void };

const meta: Meta<Args> = {
  title: 'Dashboard/Widget',
  component: NeoWidget,
  decorators: [moduleMetadata({ imports: [NeoStat, NeoSparkline] })],
  ...describeAngular('neo-widget'),
  args: { heading: 'Energy', note: 'This week', state: 'ready', message: '', level: 2, flat: false, neoRetry: fn() },
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 300px"><neo-widget ${bind(args)}>
  <neo-stat [value]="44.8" unit="kWh" change="3.1 kWh less than last week" trend="down">
    <neo-sparkline [values]="[6.2, 5.5, 7.2, 6.9, 5.9, 7.6, 5.5]"></neo-sparkline>
  </neo-stat>
</neo-widget></div>`,
  }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Loading: StoryObj<Args> = { args: { state: 'loading' } };

export const Empty: StoryObj<Args> = { args: { state: 'empty', message: 'No readings yet. They start tonight.' } };

export const Failed: StoryObj<Args> = { args: { state: 'error', message: 'No answer from the hub' } };

export const Stale: StoryObj<Args> = { args: { state: 'stale', message: 'Last reading 2 hours ago' } };
