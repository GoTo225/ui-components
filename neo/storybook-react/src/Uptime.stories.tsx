import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoUptime } from '@stuff-by-toby/neo-react';
import { uptime } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoUptime>;

const meta: Meta<Args> = {
  title: 'Dashboard/Uptime',
  ...describeReact('neo-uptime'),
  args: { label: 'Kitchen sensor', days: uptime, summary: '' },
  render: (args) => <div style={{ maxWidth: 360 }}><NeoUptime {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};
