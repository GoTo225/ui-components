import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSplitButton } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { saves } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoSplitButton> & { text: string };

const meta: Meta<Args> = {
  title: 'Split button',
  ...describeReact('neo-split-button'),
  args: { text: 'Save', options: saves, variant: 'primary', type: 'button', moreLabel: 'More ways to save', disabled: false, onSelect: fn() },
  render: ({ text, ...args }) => <NeoSplitButton {...args}>{text}</NeoSplitButton>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Default: StoryObj<Args> = { args: { variant: 'default' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
