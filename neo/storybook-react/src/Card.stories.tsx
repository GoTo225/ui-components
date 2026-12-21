import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoButton, NeoCard, NeoSwitch } from '@stuff-by-toby/neo-react';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoCard>;

const meta: Meta<Args> = {
  title: 'Layout/Card',
  ...describeReact('neo-card'),
  args: { heading: 'Living room', note: '21.5°, humidity 44%', depth: 'high', compact: false },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoCard {...args}><NeoSwitch checked>Night mode</NeoSwitch><NeoButton slot="actions">Details</NeoButton><NeoButton slot="actions" variant="primary">Comfort</NeoButton></NeoCard></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Low: StoryObj<Args> = { args: { depth: 'low' } };

export const Sunk: StoryObj<Args> = { args: { depth: 'sunk', heading: 'Today', note: 'Nothing happened yet.' } };

export const Compact: StoryObj<Args> = { args: { compact: true } };
