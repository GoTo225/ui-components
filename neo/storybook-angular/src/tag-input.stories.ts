import type { Meta, StoryObj } from '@storybook/angular';
import { NeoTagInput } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoTagInput> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Tag input',
  component: NeoTagInput,
  ...describeAngular('neo-tag-input'),
  args: { label: 'Labels', value: ['Upstairs', 'Rented'], placeholder: 'Add and press Enter', labelStyle: 'above', hint: '', error: '', fix: '', name: 'labels', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-tag-input ${bind(args)}></neo-tag-input></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const Empty: StoryObj<Args> = { args: { value: [] } };

export const AtMostThree: StoryObj<Args> = { args: { value: ['Upstairs', 'Rented', 'Quiet'], max: 3, hint: 'Three at most' } };

export const WithError: StoryObj<Args> = { args: { error: 'One of them is used elsewhere' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
