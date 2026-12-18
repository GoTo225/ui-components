import type { Meta, StoryObj } from '@storybook/angular';
import { NeoCascadeSelect } from '@stuff-by-toby/neo-angular';
import { fn } from 'storybook/test';
import { house } from '../../storybook-shared/examples';
import { bind, describeAngular } from './describe';

type Args = Partial<NeoCascadeSelect> & { input: () => void; change: () => void };

const meta: Meta<Args> = {
  title: 'Forms/Cascade select',
  component: NeoCascadeSelect,
  ...describeAngular('neo-cascade-select'),
  args: { label: 'Sensor in', value: 'study', options: house, placeholder: 'Choose a room', labelStyle: 'above', hint: '', error: '', fix: '', name: 'sensor', required: false, disabled: false, input: fn(), change: fn() },
  render: (args) => ({ props: args, template: `<div style="max-width: 374px"><neo-cascade-select ${bind(args)}></neo-cascade-select></div>` }),
};
export default meta;

export const Playground: StoryObj<Args> = {};

export const NothingChosen: StoryObj<Args> = { args: { value: '' } };

export const WithError: StoryObj<Args> = { args: { error: 'This room has one already' } };

export const Disabled: StoryObj<Args> = { args: { disabled: true } };
