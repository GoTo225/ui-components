import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoMedia } from 'neo-react';
import { fn } from 'storybook/test';
import { outputs } from '../../shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoMedia>;

const meta: Meta<Args> = {
  title: 'Smart home/Media',
  ...describeReact('neo-media'),
  args: { heading: 'Slow Harbour', note: 'The Lantern Trio', status: 'Playing on Kitchen speaker', playing: true, volume: 35, output: 'kitchen', outputs, label: 'Kitchen speaker', disabled: false, flat: false, onInput: fn(), onChange: fn(), onPrevious: fn(), onNext: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoMedia {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Paused: StoryObj<Args> = { args: { playing: false, status: 'Paused' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
