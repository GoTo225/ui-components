import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCamera } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { picture } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoCamera>;

const meta: Meta<Args> = {
  title: 'Smart home/Camera',
  ...describeReact('neo-camera'),
  args: { label: 'Front door', note: 'Front door, updated just now', paused: false, talking: false, ringing: false, viewOnly: false, offline: false, disabled: false, onInput: fn(), onChange: fn(), onSnapshot: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoCamera {...args}><img src={picture} alt="" /></NeoCamera></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Doorbell: StoryObj<Args> = { args: { ringing: true } };

export const OnlyToLook: StoryObj<Args> = { args: { viewOnly: true } };

export const Offline: StoryObj<Args> = { args: { offline: true, note: 'Last seen at 14:10' } };
