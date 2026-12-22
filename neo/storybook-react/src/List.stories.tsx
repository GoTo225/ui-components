import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoList } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { roomList } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoList>;

const meta: Meta<Args> = {
  title: 'Data display/List',
  ...describeReact('neo-list'),
  args: { label: 'Rooms', items: roomList, actionable: false, flat: false, empty: '', onSelect: fn() },
  render: (args) => <div style={{ maxWidth: 440 }}><NeoList {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

/** Every row can be pressed. */
export const Actionable: StoryObj<Args> = { args: { actionable: true } };

/** Icons in front instead of letters. */
export const Icons: StoryObj<Args> = { args: { items: [{ label: 'Lights', note: '3 on', icon: 'bulb', meta: '3 / 8' }, { label: 'Locks', note: 'All locked', icon: 'lock' }, { label: 'Cameras', note: 'Garden offline', icon: 'camera', danger: true }] } };

/** No rows yet. */
export const Empty: StoryObj<Args> = { args: { items: [] } };
