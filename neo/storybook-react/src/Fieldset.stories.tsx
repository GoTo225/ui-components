import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoFieldset, NeoSwitch } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoFieldset>;

const meta: Meta<Args> = {
  title: 'Layout/Fieldset',
  ...describeReact('neo-fieldset'),
  args: { legend: 'Night rules', collapsible: false, collapsed: false, onToggle: fn() },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoFieldset {...args}><NeoSwitch checked>Lower at night</NeoSwitch><NeoSwitch>Mute alerts</NeoSwitch></NeoFieldset></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Collapsible: StoryObj<Args> = { args: { collapsible: true } };

export const Collapsed: StoryObj<Args> = { args: { collapsible: true, collapsed: true } };
