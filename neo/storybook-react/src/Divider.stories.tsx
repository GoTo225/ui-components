import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoDivider } from '@stuff-by-toby/neo-react';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoDivider>;

const meta: Meta<Args> = {
  title: 'Layout/Divider',
  ...describeReact('neo-divider'),
  args: { vertical: false },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoDivider {...args}>or</NeoDivider></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Plain: StoryObj<Args> = {};

export const Upright: StoryObj<Args> = { args: { vertical: true } };
