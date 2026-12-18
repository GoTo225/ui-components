import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSpanChart } from '@stuff-by-toby/neo-react';
import { spans } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoSpanChart>;

const meta: Meta<Args> = {
  title: 'Dashboard/Span chart',
  ...describeReact('neo-span-chart'),
  args: { label: 'Coldest to warmest', spans, unit: '°', digits: 1, min: 14, max: 24 },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoSpanChart {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const WithoutAValueNow: StoryObj<Args> = { args: { spans: spans.map(({ name, low, high }) => ({ name, low, high })) } };
