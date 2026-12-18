import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoRating } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoRating>;

const meta: Meta<Args> = {
  title: 'Forms/Rating',
  ...describeReact('neo-rating'),
  args: { label: 'How was the visit?', value: 4, max: 5, readonly: false, hint: '', error: '', fix: '', name: 'stars', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoRating {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Average: StoryObj<Args> = { args: { label: 'Average', value: 4.3, readonly: true } };

export const NothingChosen: StoryObj<Args> = { args: { value: 0 } };

export const WithError: StoryObj<Args> = { args: { value: 0, error: 'Choose at least one star' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
