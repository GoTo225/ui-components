import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoDonut } from '@stuff-by-toby/neo-react';
import { parts } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoDonut>;

const meta: Meta<Args> = {
  title: 'Dashboard/Donut',
  ...describeReact('neo-donut'),
  args: { label: 'Where it goes', parts, unit: 'kWh', digits: 1 },
  render: (args) => <div style={{ maxWidth: 360 }}><NeoDonut {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};
