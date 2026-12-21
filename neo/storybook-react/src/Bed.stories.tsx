import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoBed } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { bedPositions, bedSides } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoBed>;

const meta: Meta<Args> = {
  title: 'Smart home/Bed and blanket',
  ...describeReact('neo-bed'),
  args: { label: 'Bed', positions: bedPositions, position: 'read', sides: bedSides, warmths: 5, prewarm: true, prewarmTime: '22:30', disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoBed {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Blanket: StoryObj<Args> = { args: { positions: [], sides: [{ value: 'all', label: 'Blanket', warmth: 2 }] } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
