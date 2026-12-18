import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoToggleButton } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoToggleButton> & { text: string };

const meta: Meta<Args> = {
  title: 'Toggle button',
  ...describeReact('neo-toggle-button'),
  args: { text: 'Child lock', pressed: true, iconOnly: false, name: '', value: 'on', disabled: false, onChange: fn() },
  render: ({ text, ...args }) => <NeoToggleButton {...args}>{text}</NeoToggleButton>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Up: StoryObj<Args> = { args: { pressed: false } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
