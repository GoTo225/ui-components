import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoRemote } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { sources } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoRemote>;

const meta: Meta<Args> = {
  title: 'Smart home/Remote',
  ...describeReact('neo-remote'),
  args: { label: 'Living room TV', on: true, muted: false, channels: true, source: 'tv', sources, disabled: false, flat: false, onInput: fn(), onChange: fn(), onPress: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoRemote {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const StreamingStick: StoryObj<Args> = { args: { label: 'Streaming stick', on: undefined, channels: false, sources: [] } };

export const Off: StoryObj<Args> = { args: { on: false } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
