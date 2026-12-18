import type { Meta, StoryObj } from '@storybook/angular';
import { NeoRating } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoRating> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Rating',
  component: NeoRating,
  ...describeAngular('neo-rating'),
  args: { label: 'How was the visit?', value: 4, max: 5, readonly: false, hint: '', error: '', fix: '', name: 'stars', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-rating ${bind(args)}></neo-rating></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Average: StoryObj<Args> = { args: { label: 'Average', value: 4.3, readonly: true } };

export const NothingChosen: StoryObj<Args> = { args: { value: 0 } };

export const WithError: StoryObj<Args> = { args: { value: 0, error: 'Choose at least one star' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
