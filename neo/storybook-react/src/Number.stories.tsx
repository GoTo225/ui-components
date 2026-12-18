import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoNumber } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoNumber>;

const meta: Meta<Args> = {
  title: 'Forms/Number',
  ...describeReact('neo-number'),
  args: { label: 'Radiators', value: 4, min: 1, max: 12, step: 1, unit: 'in this room', labelStyle: 'above', hint: '', error: '', fix: '', name: 'radiators', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoNumber {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Decimals: StoryObj<Args> = { args: { label: 'Offset', value: -0.5, min: -5, max: 5, step: 0.5, unit: 'degrees' } };

export const WithError: StoryObj<Args> = { args: { error: 'This room has only two' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
