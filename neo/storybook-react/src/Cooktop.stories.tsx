import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCooktop } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { cookZones } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoCooktop>;

const meta: Meta<Args> = {
  title: 'Smart home/Cooktop',
  ...describeReact('neo-cooktop'),
  args: { label: 'Cooktop', zones: cookZones, levels: 9, locked: false, disabled: false, flat: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoCooktop {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Locked: StoryObj<Args> = { args: { locked: true } };

export const AllOff: StoryObj<Args> = { args: { zones: cookZones.map((zone) => ({ ...zone, level: 0, hot: false })) } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
