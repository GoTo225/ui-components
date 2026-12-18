import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoTagInput } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoTagInput>;

const meta: Meta<Args> = {
  title: 'Forms/Tag input',
  ...describeReact('neo-tag-input'),
  args: { label: 'Labels', value: ['Upstairs', 'Rented'], placeholder: 'Add and press Enter', labelStyle: 'above', hint: '', error: '', fix: '', name: 'labels', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoTagInput {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Empty: StoryObj<Args> = { args: { value: [] } };

export const AtMostThree: StoryObj<Args> = { args: { value: ['Upstairs', 'Rented', 'Quiet'], max: 3, hint: 'Three at most' } };

export const WithError: StoryObj<Args> = { args: { error: 'One of them is used elsewhere' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
