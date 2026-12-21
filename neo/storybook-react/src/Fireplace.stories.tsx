import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoFireplace } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { fireTimers } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoFireplace>;

const meta: Meta<Args> = {
  title: 'Smart home/Fireplace',
  ...describeReact('neo-fireplace'),
  args: { label: 'Fireplace', on: false, flame: 3, levels: 5, timers: fireTimers, timer: '2', note: 'Cold, pilot on', disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoFireplace {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Burning: StoryObj<Args> = { args: { on: true, note: 'Living room, 21°' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
