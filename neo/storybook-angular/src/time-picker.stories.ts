import type { Meta, StoryObj } from '@storybook/angular';
import { NeoTimePicker } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoTimePicker> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Time picker',
  component: NeoTimePicker,
  ...describeAngular('neo-time-picker'),
  args: { label: 'Wake up', value: '06:30', step: 1, min: '', max: '', hours: 24, inline: false, labelStyle: 'above', hint: '', error: '', fix: '', name: 'wake', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-time-picker ${bind(args)}></neo-time-picker></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const OnThePage: StoryObj<Args> = { args: { inline: true } };

export const TwelveHours: StoryObj<Args> = { args: { inline: true, hours: 12, value: '18:45' } };

export const QuarterHours: StoryObj<Args> = { args: { inline: true, step: 15 } };

export const NothingChosen: StoryObj<Args> = { args: { inline: true, value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'The heating needs longer' } };

export const Disabled: StoryObj<Args> = { args: { inline: true, disabled: true } };
