import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoNetwork } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoNetwork>;

const meta: Meta<Args> = {
  title: 'Smart home/Network',
  ...describeReact('neo-network'),
  args: { label: 'Home network', online: true, note: '12 devices', guests: false, busy: false, disabled: false, flat: false, onInput: fn(), onChange: fn(), onRestart: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoNetwork {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Offline: StoryObj<Args> = { args: { online: false, note: 'No signal since 14:10' } };

export const Restarting: StoryObj<Args> = { args: { busy: true, note: '' } };
