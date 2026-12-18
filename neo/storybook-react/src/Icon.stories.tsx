import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoIcon } from '@stuff-by-toby/neo-react';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoIcon>;

const meta: Meta<Args> = {
  title: 'Icon',
  ...describeReact('neo-icon'),
  args: { name: 'lamp', label: 'Lamp' },
  render: (args) => <div style={{ maxWidth: 60 }}><NeoIcon {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};
