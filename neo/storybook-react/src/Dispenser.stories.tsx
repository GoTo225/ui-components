import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoDispenser } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoDispenser>;

const meta: Meta<Args> = {
  title: 'Smart home/Dispenser',
  ...describeReact('neo-dispenser'),
  args: { label: 'Pet feeder', amount: 2, min: 1, max: 10, portion: 12, unit: 'g', action: 'Feed now', note: 'Last fed at 07:15, 24 g.', busy: false, disabled: false, flat: false, onInput: fn(), onChange: fn(), onDispense: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoDispenser {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Busy: StoryObj<Args> = { args: { busy: true } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
