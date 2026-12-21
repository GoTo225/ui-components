import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoMixer } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { programmes } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoMixer>;

const meta: Meta<Args> = {
  title: 'Smart home/Blender and mixer',
  ...describeReact('neo-mixer'),
  args: { label: 'Blender', programmes, programme: 'smoothie', speed: 6, speeds: 10, note: 'Smoothie, 60 s', running: false, pulsing: false, disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoMixer {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Running: StoryObj<Args> = { args: { running: true } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
