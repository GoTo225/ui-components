import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoCascadeSelect } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { house } from '../../storybook-shared/examples';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoCascadeSelect>;

const meta: Meta<Args> = {
  title: 'Forms/Cascade select',
  ...describeReact('neo-cascade-select'),
  args: { label: 'Sensor in', value: 'study', options: house, placeholder: 'Choose a room', labelStyle: 'above', hint: '', error: '', fix: '', name: 'sensor', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoCascadeSelect {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NothingChosen: StoryObj<Args> = { args: { value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'This room has one already' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
