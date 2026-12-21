import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoPanel } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoPanel>;

const meta: Meta<Args> = {
  title: 'Layout/Panel',
  ...describeReact('neo-panel'),
  args: { heading: 'Water heater', collapsible: true, collapsed: false, onToggle: fn() },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoPanel {...args}><p style={{ margin: 0 }}>Heats to 55° every morning and rests while nobody is home.</p></NeoPanel></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Collapsed: StoryObj<Args> = { args: { collapsed: true } };

export const Fixed: StoryObj<Args> = { args: { collapsible: false } };
