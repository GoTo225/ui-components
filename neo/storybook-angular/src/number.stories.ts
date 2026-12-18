import type { Meta, StoryObj } from '@storybook/angular';
import { NeoNumber } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoNumber> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Number',
  component: NeoNumber,
  ...describeAngular('neo-number'),
  args: { label: 'Radiators', value: 4, min: 1, max: 12, step: 1, unit: 'in this room', labelStyle: 'above', hint: '', error: '', fix: '', name: 'radiators', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-number ${bind(args)}></neo-number></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Decimals: StoryObj<Args> = { args: { label: 'Offset', value: -0.5, min: -5, max: 5, step: 0.5, unit: 'degrees' } };

export const WithError: StoryObj<Args> = { args: { error: 'This room has only two' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
