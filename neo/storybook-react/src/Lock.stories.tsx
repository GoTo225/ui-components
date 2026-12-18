import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoLock } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoLock>;

const meta: Meta<Args> = {
  title: 'Smart home/Lock',
  ...describeReact('neo-lock'),
  args: { label: 'Front door', locked: true, busy: false, disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoLock {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Unlocked: StoryObj<Args> = { args: { locked: false } };

export const Busy: StoryObj<Args> = { args: { busy: true } };
