import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { NeoTimePicker } from '@stuff-by-toby/neo-react';
import { fn } from 'storybook/test';
import { describeReact } from './describe';

type Args = ComponentProps<typeof NeoTimePicker>;

const meta: Meta<Args> = {
  title: 'Forms/Time picker',
  ...describeReact('neo-time-picker'),
  args: { label: 'Wake up', value: '06:30', step: 1, min: '', max: '', hours: 24, inline: false, labelStyle: 'above', hint: '', error: '', fix: '', name: 'wake', required: false, disabled: false, onInput: fn(), onChange: fn() },
  render: (args) => <div style={{ maxWidth: 374 }}><NeoTimePicker {...args} /></div>,
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const OnThePage: StoryObj<Args> = { args: { inline: true } };

export const TwelveHours: StoryObj<Args> = { args: { inline: true, hours: 12, value: '18:45' } };

export const QuarterHours: StoryObj<Args> = { args: { inline: true, step: 15 } };

export const NothingChosen: StoryObj<Args> = { args: { inline: true, value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'The heating needs longer' } };

export const Disabled: StoryObj<Args> = { args: { inline: true, disabled: true } };
