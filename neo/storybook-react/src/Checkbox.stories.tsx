import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCheckbox } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoCheckbox> & { text: string };

const meta: Meta<Args> = {
  title: 'Forms/Checkbox',
  ...describeReact('neo-checkbox'),
  args: { text: 'Weekdays', checked: false, disabled: false, required: false, name: 'days', value: 'on', onChange: fn(), onInput: fn() },
  render: ({ text, ...args }) => <NeoCheckbox {...args}>{text}</NeoCheckbox>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const States: StoryObj<Args> = {
  render: () => (
    <div className="stack">
      <NeoCheckbox>Off</NeoCheckbox>
      <NeoCheckbox checked>On</NeoCheckbox>
      <NeoCheckbox disabled>Off, disabled</NeoCheckbox>
      <NeoCheckbox checked disabled>On, disabled</NeoCheckbox>
    </div>
  ),
};
