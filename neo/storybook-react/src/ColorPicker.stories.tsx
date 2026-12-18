import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoColorPicker } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoColorPicker>;

const meta: Meta<Args> = {
  title: 'Forms/Colour picker',
  ...describeReact('neo-color-picker'),
  args: { label: 'Lamp colour', value: '#DDA33C', inline: false, labelStyle: 'above', hint: '', error: '', fix: '', name: 'lamp', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoColorPicker {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const OnThePage: StoryObj<Args> = { args: { inline: true } };

export const NothingChosen: StoryObj<Args> = { args: { value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'This lamp cannot show black', value: '#000000' } };

export const Disabled: StoryObj<Args> = { args: { inline: true, disabled: true } };
