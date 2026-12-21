import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSplitter } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoSplitter>;

const meta: Meta<Args> = {
  title: 'Layout/Splitter',
  ...describeReact('neo-splitter'),
  args: { label: 'Rooms and details', value: 45, min: 15, vertical: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoSplitter {...args}><div slot="start"><b>Rooms</b></div><div slot="end"><b>Details</b></div></NeoSplitter></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Vertical: StoryObj<Args> = { args: { vertical: true } };
