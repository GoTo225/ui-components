import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoSwitch } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoSwitch> & { text: string };

const meta: Meta<Args> = {
  title: 'Switch',
  ...describeReact('neo-switch'),
  args: { text: 'Night mode', checked: false, disabled: false, required: false, name: 'night', value: 'on', onChange: fn(), onInput: fn() },
  render: ({ text, ...args }) => <NeoSwitch {...args}>{text}</NeoSwitch>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const States: StoryObj<Args> = {
  render: () => (
    <div className="stack">
      <NeoSwitch>Off</NeoSwitch>
      <NeoSwitch checked>On</NeoSwitch>
      <NeoSwitch disabled>Off, disabled</NeoSwitch>
      <NeoSwitch checked disabled>On, disabled</NeoSwitch>
    </div>
  ),
};
