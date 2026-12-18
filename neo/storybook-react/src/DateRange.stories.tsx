import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoDateRange } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoDateRange>;

const meta: Meta<Args> = {
  title: 'Dashboard/Date range',
  ...describeReact('neo-date-range'),
  args: { label: 'Time span', start: '2026-12-09', end: '2026-12-15', min: '', max: '', disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 420 }}><NeoDateRange {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NothingChosen: StoryObj<Args> = { args: { start: '', end: '' } };

export const OwnPresets: StoryObj<Args> = { args: { presets: [{ label: 'Christmas', start: '2026-12-24', end: '2026-12-26' }] } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
