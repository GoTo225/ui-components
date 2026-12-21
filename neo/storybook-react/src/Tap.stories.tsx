import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoTap } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { amounts, waters, sprays } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoTap>;

const meta: Meta<Args> = {
  title: 'Smart home/Faucet and shower',
  ...describeReact('neo-tap'),
  args: { label: 'Kitchen faucet', kind: 'faucet', amounts, amount: '500', modes: waters, mode: 'warm', running: false, progress: 0, disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoTap {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Pouring: StoryObj<Args> = { args: { running: true, progress: 40 } };

export const Shower: StoryObj<Args> = { args: { label: 'Shower', kind: 'shower', modes: sprays, mode: 'normal', temperature: 38 } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
