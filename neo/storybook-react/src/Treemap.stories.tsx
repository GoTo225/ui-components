import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoTreemap } from '@stuff-by-toby/neo-react';
import { users } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoTreemap>;

const meta: Meta<Args> = {
  title: 'Dashboard/Treemap',
  ...describeReact('neo-treemap'),
  args: { label: 'Biggest users', parts: users, unit: 'kWh', digits: 1 },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoTreemap {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const ManyParts: StoryObj<Args> = { args: { parts: [...users, ...Array.from({ length: 12 }, (_, i) => ({ name: `Device ${i + 1}`, value: 2 / (i + 1) }))] } };
