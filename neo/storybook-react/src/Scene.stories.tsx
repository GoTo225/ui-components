import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoScene } from '@stuff-by-toby/neo-react';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoScene>;

const meta: Meta<Args> = {
  title: 'Smart home/Scene',
  ...describeReact('neo-scene'),
  args: { label: 'Good night', note: 'All off, locked', icon: 'moon', active: false, disabled: false },
  render: (args) => <div style={{ maxWidth: 220 }}><NeoScene {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Active: StoryObj<Args> = { args: { active: true } };
