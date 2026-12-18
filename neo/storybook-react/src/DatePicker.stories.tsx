import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoDatePicker } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoDatePicker>;

const meta: Meta<Args> = {
  title: 'Forms/Date picker',
  ...describeReact('neo-date-picker'),
  args: { label: 'Service visit', value: '2026-12-17', min: '', max: '', inline: false, labelStyle: 'above', hint: '', error: '', fix: '', name: 'day', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoDatePicker {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const OnThePage: StoryObj<Args> = { args: { inline: true } };

export const OnlySomeDays: StoryObj<Args> = { args: { min: '2026-12-10', max: '2026-12-22', inline: true } };

export const NothingChosen: StoryObj<Args> = { args: { value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'Nobody is free on this day' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
