import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoMask } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoMask>;

const meta: Meta<Args> = {
  title: 'Forms/Mask',
  ...describeReact('neo-mask'),
  args: { label: 'Serial number', mask: 'AA-99-99', value: 'NK-40-72', placeholder: 'AB-12-34', readonly: false, labelStyle: 'above', hint: '', error: '', fix: '', name: 'serial', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoMask {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Phone: StoryObj<Args> = { args: { label: 'Phone', mask: '(999) 999-9999', value: '5550123456', placeholder: '(555) 012-3456' } };

export const WithError: StoryObj<Args> = { args: { error: 'This device is registered already' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
