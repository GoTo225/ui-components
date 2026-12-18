import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoMultiSelect } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { roomNames } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoMultiSelect>;

const meta: Meta<Args> = {
  title: 'Forms/Multi-select',
  ...describeReact('neo-multi-select'),
  args: { label: 'Rooms', value: ['Kitchen', 'Study'], options: roomNames, placeholder: 'Choose rooms', labelStyle: 'above', hint: '', error: '', fix: '', name: 'rooms', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoMultiSelect {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NothingChosen: StoryObj<Args> = { args: { value: [] } };

export const Many: StoryObj<Args> = { args: { value: ['Kitchen', 'Living room', 'Bathroom', 'Study'] } };

export const WithError: StoryObj<Args> = { args: { error: 'The study has no sensor' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
