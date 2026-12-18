import type { Meta, StoryObj } from '@storybook/angular';
import { NeoDatePicker } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoDatePicker> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Date picker',
  component: NeoDatePicker,
  ...describeAngular('neo-date-picker'),
  args: { label: 'Service visit', value: '2026-12-17', min: '', max: '', inline: false, labelStyle: 'above', hint: '', error: '', fix: '', name: 'day', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-date-picker ${bind(args)}></neo-date-picker></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const OnThePage: StoryObj<Args> = { args: { inline: true } };

export const OnlySomeDays: StoryObj<Args> = { args: { min: '2026-12-10', max: '2026-12-22', inline: true } };

export const NothingChosen: StoryObj<Args> = { args: { value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'Nobody is free on this day' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
