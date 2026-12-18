import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoMultiples } from '@stuff-by-toby/neo-react';
import { roomsDay } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoMultiples>;

const meta: Meta<Args> = {
  title: 'Dashboard/Multiples',
  ...describeReact('neo-multiples'),
  args: { label: 'Rooms over the day', series: roomsDay, unit: '°', digits: 1, mark: 20 },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoMultiples {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};
