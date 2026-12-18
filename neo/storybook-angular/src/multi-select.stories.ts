import type { Meta, StoryObj } from '@storybook/angular';
import { NeoMultiSelect } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { roomNames } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoMultiSelect> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Multi-select',
  component: NeoMultiSelect,
  ...describeAngular('neo-multi-select'),
  args: { label: 'Rooms', value: ['Kitchen', 'Study'], options: roomNames, placeholder: 'Choose rooms', labelStyle: 'above', hint: '', error: '', fix: '', name: 'rooms', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-multi-select ${bind(args)}></neo-multi-select></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NothingChosen: StoryObj<Args> = { args: { value: [] } };

export const Many: StoryObj<Args> = { args: { value: ['Kitchen', 'Living room', 'Bathroom', 'Study'] } };

export const WithError: StoryObj<Args> = { args: { error: 'The study has no sensor' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
