import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoAlarm } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoAlarm>;

const meta: Meta<Args> = {
  title: 'Smart home/Alarm',
  ...describeReact('neo-alarm'),
  args: { label: 'Alarm', mode: 'home', note: 'You can move freely inside.', ringing: false, disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoAlarm {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Ringing: StoryObj<Args> = { args: { ringing: true, note: 'Motion in the hall at 02:14' } };

export const Off: StoryObj<Args> = { args: { mode: 'off', note: 'All six doors and windows are closed.' } };
