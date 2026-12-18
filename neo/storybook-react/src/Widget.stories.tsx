import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSparkline, NeoStat, NeoWidget } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoWidget>;

const meta: Meta<Args> = {
  title: 'Dashboard/Widget',
  ...describeReact('neo-widget'),
  args: { heading: 'Energy', note: 'This week', state: 'ready', message: '', level: 2, flat: false, onRetry: fn() },
  render: (args) => (
    <div style={{ maxWidth: 300 }}>
      <NeoWidget {...args}>
        <NeoStat value={44.8} unit="kWh" change="3.1 kWh less than last week" trend="down">
          <NeoSparkline values={[6.2, 5.5, 7.2, 6.9, 5.9, 7.6, 5.5]} />
        </NeoStat>
      </NeoWidget>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Loading: StoryObj<Args> = { args: { state: 'loading' } };

export const Empty: StoryObj<Args> = { args: { state: 'empty', message: 'No readings yet. They start tonight.' } };

export const Failed: StoryObj<Args> = { args: { state: 'error', message: 'No answer from the hub' } };

export const Stale: StoryObj<Args> = { args: { state: 'stale', message: 'Last reading 2 hours ago' } };
