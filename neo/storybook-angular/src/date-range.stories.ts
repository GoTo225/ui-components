import type { Meta, StoryObj } from '@storybook/angular';
import { NeoDateRange } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoDateRange> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Dashboard/Date range',
  component: NeoDateRange,
  ...describeAngular('neo-date-range'),
  args: { label: 'Time span', start: '2026-12-09', end: '2026-12-15', min: '', max: '', disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 420px"><neo-date-range ${bind(args)}></neo-date-range></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NothingChosen: StoryObj<Args> = { args: { start: '', end: '' } };

export const OwnPresets: StoryObj<Args> = { args: { presets: [{ label: 'Christmas', start: '2026-12-24', end: '2026-12-26' }] } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
