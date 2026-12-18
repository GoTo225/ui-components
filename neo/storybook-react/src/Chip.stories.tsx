import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoChip } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoChip> & { text: string };

const meta: Meta<Args> = {
  title: 'Chip',
  ...describeReact('neo-chip'),
  args: { text: 'Upstairs', icon: 'home', removable: true, disabled: false, onRemove: fn() },
  render: ({ text, ...args }) => <NeoChip {...args}>{text}</NeoChip>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const OnlyText: StoryObj<Args> = { args: { icon: '', removable: false } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
