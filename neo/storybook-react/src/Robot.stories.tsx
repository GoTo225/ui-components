import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoRobot } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoRobot>;

const meta: Meta<Args> = {
  title: 'Smart home/Robot',
  ...describeReact('neo-robot'),
  args: { label: 'Robot vacuum', state: 'cleaning', rooms: ['Living room', 'Kitchen', 'Hall', 'Study'], selected: ['Living room', 'Kitchen'], battery: 76, note: '', disabled: false, flat: false, onInput: fn(), onChange: fn(), onFind: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoRobot {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const AtTheDock: StoryObj<Args> = { args: { state: 'docked', selected: [], battery: 100 } };

export const Stuck: StoryObj<Args> = { args: { state: 'error', note: 'Stuck under the sofa' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
