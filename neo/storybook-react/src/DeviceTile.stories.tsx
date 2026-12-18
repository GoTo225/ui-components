import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoDeviceTile } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoDeviceTile>;

const meta: Meta<Args> = {
  title: 'Smart home/Device tile',
  ...describeReact('neo-device-tile'),
  args: { label: 'Floor lamp', status: 'At 60 %', offStatus: '', icon: 'lamp', on: true, offline: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 170 }}><NeoDeviceTile {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Off: StoryObj<Args> = { args: { on: false } };

export const Offline: StoryObj<Args> = { args: { offline: true } };
